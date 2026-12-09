/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：图像识别页面，上传图片调用 POST /api/vision/describe 返回描述
 */
(function () {
    var LJR_fileInput = document.getElementById('LJR_vision_file');
    var LJR_dropzone = document.getElementById('LJR_vision_dropzone');
    var LJR_previewBox = document.getElementById('LJR_vision_preview_box');
    var LJR_preview = document.getElementById('LJR_vision_preview');
    var LJR_meta = document.getElementById('LJR_vision_meta');
    var LJR_prompt = document.getElementById('LJR_vision_prompt');
    var LJR_go = document.getElementById('LJR_vision_go');
    var LJR_status = document.getElementById('LJR_vision_status');
    var LJR_result = document.getElementById('LJR_vision_result');
    var LJR_model = document.getElementById('LJR_vision_model');

    var LJR_file = null;
    var LJR_busy = false;

    function LJR_size(LJR_bytes) {
        if (LJR_bytes < 1024) return LJR_bytes + ' B';
        if (LJR_bytes < 1024 * 1024) return (LJR_bytes / 1024).toFixed(1) + ' KB';
        return (LJR_bytes / 1024 / 1024).toFixed(2) + ' MB';
    }

    function LJR_pickFile(LJR_picked) {
        if (!LJR_picked) return;
        if (!/^image\//.test(LJR_picked.type)) {
            LJR_status.textContent = '只支持图片文件';
            return;
        }
        if (LJR_picked.size > 10 * 1024 * 1024) {
            LJR_status.textContent = '图片超过 10MB，请压缩后再传';
            return;
        }

        LJR_file = LJR_picked;
        LJR_preview.src = URL.createObjectURL(LJR_picked);
        LJR_previewBox.classList.remove('LJR_hide');
        LJR_meta.textContent = LJR_picked.name + ' · ' + LJR_picked.type + ' · ' + LJR_size(LJR_picked.size);
        LJR_status.textContent = '已选择，点击「开始识别」';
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
        var LJR_dropped = LJR_e.dataTransfer.files[0];
        if (LJR_dropped) {
            LJR_pickFile(LJR_dropped);
        }
    });

    async function LJR_describe() {
        if (LJR_busy) return;
        if (!LJR_file) {
            LJR_status.textContent = '请先选择一张图片';
            return;
        }

        LJR_busy = true;
        LJR_go.disabled = true;
        LJR_go.textContent = '识别中…';
        LJR_status.textContent = '正在上传并请求视觉大模型…';
        LJR_result.innerHTML = '<p class="LJR_hint">识别中，通常需要几秒…</p>';

        var LJR_form = new FormData();
        LJR_form.append('image', LJR_file, LJR_file.name);
        LJR_form.append('prompt', LJR_prompt.value.trim());

        console.log('[前端 → /api/vision/describe]', {
            fileName: LJR_file.name,
            type: LJR_file.type,
            size: LJR_file.size,
            prompt: LJR_prompt.value.trim()
        });

        try {
            var LJR_res = await fetch('/api/vision/describe', { method: 'POST', body: LJR_form });
            var LJR_json = await LJR_res.json();
            console.log('[前端 ← /api/vision/describe]', LJR_json);

            if (LJR_json.code !== 0) throw new Error(LJR_json.msg);

            var LJR_data = LJR_json.data;
            LJR_result.innerHTML = '';

            var LJR_p = document.createElement('p');
            LJR_p.className = 'LJR_kb_text';
            LJR_p.textContent = LJR_data.description;
            LJR_result.appendChild(LJR_p);

            var LJR_info = document.createElement('div');
            LJR_info.className = 'LJR_kb_src';
            LJR_info.textContent = '图片：' + LJR_data.fileName + ' · ' + LJR_data.mimeType + ' · ' + LJR_size(LJR_data.size) +
                ' · 耗时 ' + LJR_data.elapsed + ' ms';
            LJR_result.appendChild(LJR_info);

            LJR_model.textContent = '模型：' + LJR_data.model + ' · 提问：' + LJR_data.prompt;
            LJR_status.textContent = '识别完成';
        } catch (LJR_err) {
            console.error('图像识别失败：', LJR_err);
            LJR_result.innerHTML = '';
            var LJR_errP = document.createElement('p');
            LJR_errP.className = 'LJR_kb_error';
            LJR_errP.textContent = '识别失败：' + LJR_err.message;
            LJR_result.appendChild(LJR_errP);
            LJR_status.textContent = '识别失败';
        } finally {
            LJR_busy = false;
            LJR_go.disabled = false;
            LJR_go.textContent = '开始识别';
        }
    }

    LJR_go.addEventListener('click', LJR_describe);
})();
