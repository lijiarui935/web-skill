/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：语音识别页面，支持浏览器录音（转为 wav）与上传音频，调用 POST /api/asr/transcribe
 */
(function () {
    var LJR_fileInput = document.getElementById('LJR_asr_file');
    var LJR_dropzone = document.getElementById('LJR_asr_dropzone');
    var LJR_picked = document.getElementById('LJR_asr_picked');
    var LJR_go = document.getElementById('LJR_asr_go');
    var LJR_result = document.getElementById('LJR_asr_result');
    var LJR_model = document.getElementById('LJR_asr_model');
    var LJR_copy = document.getElementById('LJR_asr_copy');
    var LJR_recBtn = document.getElementById('LJR_rec_btn');
    var LJR_recStatus = document.getElementById('LJR_rec_status');
    var LJR_recAudio = document.getElementById('LJR_rec_audio');

    var LJR_file = null;
    var LJR_busy = false;
    var LJR_recorder = null;
    var LJR_chunks = [];
    var LJR_recStart = 0;
    var LJR_lastText = '';

    function LJR_size(LJR_bytes) {
        if (LJR_bytes < 1024) return LJR_bytes + ' B';
        if (LJR_bytes < 1024 * 1024) return (LJR_bytes / 1024).toFixed(1) + ' KB';
        return (LJR_bytes / 1024 / 1024).toFixed(2) + ' MB';
    }

    // 李嘉蕊：浏览器录音默认是 webm/ogg，识别接口对 wav 最稳，这里解码后重新编码为 16bit PCM wav
    async function LJR_toWav(LJR_blob) {
        var LJR_ctx = new (window.AudioContext || window.webkitAudioContext)();
        var LJR_buffer = await LJR_ctx.decodeAudioData(await LJR_blob.arrayBuffer());
        var LJR_channels = LJR_buffer.numberOfChannels;
        var LJR_rate = LJR_buffer.sampleRate;
        var LJR_len = LJR_buffer.length;
        var LJR_merged = new Float32Array(LJR_len);

        for (var LJR_c = 0; LJR_c < LJR_channels; LJR_c++) {
            var LJR_data = LJR_buffer.getChannelData(LJR_c);
            for (var LJR_i = 0; LJR_i < LJR_len; LJR_i++) {
                LJR_merged[LJR_i] += LJR_data[LJR_i] / LJR_channels;
            }
        }

        var LJR_out = new ArrayBuffer(44 + LJR_len * 2);
        var LJR_view = new DataView(LJR_out);

        function LJR_str(LJR_offset, LJR_s) {
            for (var LJR_k = 0; LJR_k < LJR_s.length; LJR_k++) {
                LJR_view.setUint8(LJR_offset + LJR_k, LJR_s.charCodeAt(LJR_k));
            }
        }

        LJR_str(0, 'RIFF');
        LJR_view.setUint32(4, 36 + LJR_len * 2, true);
        LJR_str(8, 'WAVE');
        LJR_str(12, 'fmt ');
        LJR_view.setUint32(16, 16, true);
        LJR_view.setUint16(20, 1, true);
        LJR_view.setUint16(22, 1, true);
        LJR_view.setUint32(24, LJR_rate, true);
        LJR_view.setUint32(28, LJR_rate * 2, true);
        LJR_view.setUint16(32, 2, true);
        LJR_view.setUint16(34, 16, true);
        LJR_str(36, 'data');
        LJR_view.setUint32(40, LJR_len * 2, true);

        var LJR_offset = 44;
        for (var LJR_j = 0; LJR_j < LJR_len; LJR_j++) {
            var LJR_s2 = Math.max(-1, Math.min(1, LJR_merged[LJR_j]));
            LJR_view.setInt16(LJR_offset, LJR_s2 < 0 ? LJR_s2 * 0x8000 : LJR_s2 * 0x7fff, true);
            LJR_offset += 2;
        }

        await LJR_ctx.close();
        return new Blob([LJR_out], { type: 'audio/wav' });
    }

    async function LJR_startRecord() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            LJR_recStatus.textContent = '当前浏览器不支持录音，请改用上传音频';
            return;
        }
        try {
            var LJR_stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            LJR_chunks = [];
            LJR_recorder = new MediaRecorder(LJR_stream);
            LJR_recStart = Date.now();

            LJR_recorder.ondataavailable = function (LJR_e) {
                if (LJR_e.data && LJR_e.data.size) LJR_chunks.push(LJR_e.data);
            };

            LJR_recorder.onstop = async function () {
                LJR_stream.getTracks().forEach(function (LJR_t) { LJR_t.stop(); });
                LJR_recBtn.textContent = '开始录音';
                LJR_recStatus.textContent = '转换音频中…';

                try {
                    var LJR_raw = new Blob(LJR_chunks, { type: LJR_recorder.mimeType || 'audio/webm' });
                    var LJR_wav = await LJR_toWav(LJR_raw);
                    LJR_file = new File([LJR_wav], 'recording.wav', { type: 'audio/wav' });
                    LJR_recAudio.src = URL.createObjectURL(LJR_wav);
                    LJR_recAudio.classList.remove('LJR_hide');
                    LJR_picked.textContent = '已录音：recording.wav · ' + LJR_size(LJR_file.size) +
                        ' · ' + ((Date.now() - LJR_recStart) / 1000).toFixed(1) + ' 秒';
                    LJR_recStatus.textContent = '录音完成，可以识别';
                } catch (LJR_err) {
                    console.error('音频转换失败：', LJR_err);
                    LJR_recStatus.textContent = '音频转换失败，请改用上传文件';
                }
            };

            LJR_recorder.start();
            LJR_recBtn.textContent = '停止录音';
            LJR_recStatus.textContent = '正在录音…';
        } catch (LJR_err) {
            console.error('录音失败：', LJR_err);
            LJR_recStatus.textContent = '无法访问麦克风：' + LJR_err.message;
        }
    }

    LJR_recBtn.addEventListener('click', function () {
        if (LJR_recorder && LJR_recorder.state === 'recording') {
            LJR_recorder.stop();
        } else {
            LJR_startRecord();
        }
    });

    function LJR_pickFile(LJR_pickedFile) {
        if (!LJR_pickedFile) return;
        if (LJR_pickedFile.size > 20 * 1024 * 1024) {
            LJR_picked.textContent = '文件超过 20MB';
            return;
        }
        LJR_file = LJR_pickedFile;
        LJR_picked.textContent = '已选择：' + LJR_pickedFile.name + ' · ' + LJR_size(LJR_pickedFile.size);
        LJR_recAudio.classList.add('LJR_hide');
    }

    LJR_fileInput.addEventListener('change', function () {
        LJR_pickFile(LJR_fileInput.files[0]);
    });

    ['dragenter', 'dragover'].forEach(function (LJR_evt) {
        LJR_dropzone.addEventListener(LJR_evt, function (LJR_e) {
            LJR_e.preventDefault();
            LJR_dropzone.classList.add('LJR_drag');
        });
    });

    ['dragleave', 'drop'].forEach(function (LJR_evt) {
        LJR_dropzone.addEventListener(LJR_evt, function (LJR_e) {
            LJR_e.preventDefault();
            LJR_dropzone.classList.remove('LJR_drag');
        });
    });

    LJR_dropzone.addEventListener('drop', function (LJR_e) {
        LJR_pickFile(LJR_e.dataTransfer.files[0]);
    });

    async function LJR_transcribe() {
        if (LJR_busy) return;
        if (!LJR_file) {
            LJR_picked.textContent = '请先录音或选择音频文件';
            return;
        }

        LJR_busy = true;
        LJR_go.disabled = true;
        LJR_go.textContent = '识别中…';
        LJR_result.innerHTML = '<p class="LJR_hint">正在上传并识别…</p>';

        var LJR_form = new FormData();
        LJR_form.append('audio', LJR_file, LJR_file.name);

        console.log('[前端 → /api/asr/transcribe]', {
            fileName: LJR_file.name, type: LJR_file.type, size: LJR_file.size
        });

        try {
            var LJR_res = await fetch('/api/asr/transcribe', { method: 'POST', body: LJR_form });
            var LJR_json = await LJR_res.json();
            console.log('[前端 ← /api/asr/transcribe]', LJR_json);

            if (LJR_json.code !== 0) throw new Error(LJR_json.msg);

            var LJR_data = LJR_json.data;
            LJR_lastText = LJR_data.text;
            LJR_result.innerHTML = '';

            var LJR_p = document.createElement('p');
            LJR_p.className = 'LJR_kb_text';
            LJR_p.textContent = LJR_data.text || '（没有识别到文字）';
            LJR_result.appendChild(LJR_p);

            var LJR_info = document.createElement('div');
            LJR_info.className = 'LJR_kb_src';
            LJR_info.textContent = '文件：' + LJR_data.fileName + ' · ' + LJR_size(LJR_data.size) +
                (LJR_data.duration ? ' · 音频时长 ' + LJR_data.duration + ' 秒' : '') +
                ' · 耗时 ' + LJR_data.elapsed + ' ms';
            LJR_result.appendChild(LJR_info);

            LJR_model.textContent = '模型：' + LJR_data.model;
        } catch (LJR_err) {
            console.error('语音识别失败：', LJR_err);
            LJR_result.innerHTML = '';
            var LJR_errP = document.createElement('p');
            LJR_errP.className = 'LJR_kb_error';
            LJR_errP.textContent = '识别失败：' + LJR_err.message;
            LJR_result.appendChild(LJR_errP);
        } finally {
            LJR_busy = false;
            LJR_go.disabled = false;
            LJR_go.textContent = '开始识别';
        }
    }

    LJR_go.addEventListener('click', LJR_transcribe);

    LJR_copy.addEventListener('click', async function () {
        if (!LJR_lastText) return;
        try {
            await navigator.clipboard.writeText(LJR_lastText);
            LJR_copy.textContent = '已复制';
            setTimeout(function () { LJR_copy.textContent = '复制文字'; }, 1500);
        } catch (LJR_err) {
            LJR_copy.textContent = '复制失败';
        }
    });
})();
