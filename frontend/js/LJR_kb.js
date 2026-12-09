/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：知识库管理（上传/列表/删除）与基于知识库的问答
 */
(function () {
    var LJR_fileInput = document.getElementById('LJR_kb_file');
    var LJR_dropzone = document.getElementById('LJR_kb_dropzone');
    var LJR_listBox = document.getElementById('LJR_kb_list');
    var LJR_total = document.getElementById('LJR_kb_total');
    var LJR_uploadStatus = document.getElementById('LJR_kb_upload_status');
    var LJR_refresh = document.getElementById('LJR_kb_refresh');
    var LJR_input = document.getElementById('LJR_kb_input');
    var LJR_ask = document.getElementById('LJR_kb_ask');
    var LJR_status = document.getElementById('LJR_kb_status');
    var LJR_model = document.getElementById('LJR_kb_model');
    var LJR_answer = document.getElementById('LJR_kb_answer');
    var LJR_busy = false;

    function LJR_size(LJR_bytes) {
        if (LJR_bytes < 1024) return LJR_bytes + ' B';
        if (LJR_bytes < 1024 * 1024) return (LJR_bytes / 1024).toFixed(1) + ' KB';
        return (LJR_bytes / 1024 / 1024).toFixed(2) + ' MB';
    }

    function LJR_time(LJR_iso) {
        var LJR_d = new Date(LJR_iso);
        return LJR_d.toLocaleString('zh-CN', { hour12: false });
    }

    async function LJR_loadList() {
        LJR_status.textContent = '正在加载列表…';
        try {
            var LJR_res = await fetch('/api/kb/list');
            var LJR_json = await LJR_res.json();
            if (LJR_json.code !== 0) throw new Error(LJR_json.msg);

            var LJR_docs = LJR_json.data.list;
            LJR_total.textContent = LJR_docs.length;

            if (!LJR_docs.length) {
                LJR_listBox.innerHTML = '<p class="LJR_hint">还没有文件，先上传两个试试。</p>';
                LJR_status.textContent = '知识库为空';
                return;
            }

            LJR_listBox.innerHTML = '';
            LJR_docs.forEach(function (LJR_doc) {
                var LJR_row = document.createElement('div');
                LJR_row.className = 'LJR_kb_item';

                var LJR_info = document.createElement('div');
                var LJR_name = document.createElement('b');
                LJR_name.textContent = LJR_doc.name;
                var LJR_meta = document.createElement('span');
                LJR_meta.className = 'LJR_hint';
                LJR_meta.textContent = LJR_doc.ext + ' · ' + LJR_size(LJR_doc.size) +
                    ' · ' + LJR_doc.textLength + ' 字 · ' + LJR_doc.chunkCount + ' 段 · ' + LJR_time(LJR_doc.createdAt);

                LJR_info.appendChild(LJR_name);
                LJR_info.appendChild(document.createElement('br'));
                LJR_info.appendChild(LJR_meta);

                var LJR_del = document.createElement('button');
                LJR_del.type = 'button';
                LJR_del.className = 'LJR_chip';
                LJR_del.textContent = '删除';
                LJR_del.addEventListener('click', function () {
                    LJR_remove(LJR_doc);
                });

                LJR_row.appendChild(LJR_info);
                LJR_row.appendChild(LJR_del);
                LJR_listBox.appendChild(LJR_row);
            });
            LJR_status.textContent = '就绪';
        } catch (LJR_err) {
            console.error('加载知识库列表失败：', LJR_err);
            LJR_status.textContent = '加载失败：' + LJR_err.message;
        }
    }

    async function LJR_remove(LJR_doc) {
        if (!confirm('确定删除「' + LJR_doc.name + '」？')) return;
        try {
            var LJR_res = await fetch('/api/kb/' + encodeURIComponent(LJR_doc.id), { method: 'DELETE' });
            var LJR_json = await LJR_res.json();
            if (LJR_json.code !== 0) throw new Error(LJR_json.msg);
            LJR_uploadStatus.textContent = '已删除：' + LJR_doc.name;
            LJR_loadList();
        } catch (LJR_err) {
            LJR_uploadStatus.textContent = '删除失败：' + LJR_err.message;
        }
    }

    async function LJR_uploadOne(LJR_file) {
        var LJR_form = new FormData();
        LJR_form.append('file', LJR_file);
        var LJR_res = await fetch('/api/kb/upload', { method: 'POST', body: LJR_form });
        var LJR_json = await LJR_res.json();
        if (LJR_json.code !== 0) throw new Error(LJR_json.msg);
        return LJR_json.data;
    }

    async function LJR_uploadFiles(LJR_files) {
        if (!LJR_files || !LJR_files.length) return;
        for (var LJR_i = 0; LJR_i < LJR_files.length; LJR_i++) {
            LJR_uploadStatus.textContent = '正在解析（' + (LJR_i + 1) + '/' + LJR_files.length + '）：' + LJR_files[LJR_i].name;
            try {
                var LJR_meta = await LJR_uploadOne(LJR_files[LJR_i]);
                LJR_uploadStatus.textContent = '已入库：' + LJR_meta.name + '（' + LJR_meta.chunkCount + ' 段）';
                console.log('知识库上传成功：', LJR_meta);
            } catch (LJR_err) {
                console.error('上传失败：', LJR_err);
                LJR_uploadStatus.textContent = '上传失败：' + LJR_files[LJR_i].name + ' — ' + LJR_err.message;
            }
        }
        LJR_fileInput.value = '';
        LJR_loadList();
    }

    LJR_fileInput.addEventListener('change', function () {
        LJR_uploadFiles(LJR_fileInput.files);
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
        LJR_uploadFiles(LJR_e.dataTransfer.files);
    });

    LJR_refresh.addEventListener('click', LJR_loadList);

    async function LJR_doAsk() {
        var LJR_q = LJR_input.value.trim();
        if (!LJR_q || LJR_busy) return;

        LJR_busy = true;
        LJR_ask.disabled = true;
        LJR_ask.textContent = '思考中…';
        LJR_status.textContent = '正在检索知识库并请求大模型…';
        LJR_answer.innerHTML = '<p class="LJR_hint">检索中…</p>';

        // 李嘉蕊：页面侧也打印一份发给后端的数据，便于对照后端终端日志
        var LJR_payload = { question: LJR_q, provider: 'siliconflow', topK: 4 };
        console.log('[前端 → /api/kb/ask]', LJR_payload);

        try {
            var LJR_res = await fetch('/api/kb/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(LJR_payload)
            });
            var LJR_json = await LJR_res.json();
            console.log('[前端 ← /api/kb/ask]', LJR_json);

            if (LJR_json.code !== 0) throw new Error(LJR_json.msg);

            var LJR_data = LJR_json.data;
            LJR_answer.innerHTML = '';

            var LJR_p = document.createElement('p');
            LJR_p.className = 'LJR_kb_text';
            LJR_p.textContent = LJR_data.answer;
            LJR_answer.appendChild(LJR_p);

            if (LJR_data.sources && LJR_data.sources.length) {
                var LJR_title = document.createElement('div');
                LJR_title.className = 'LJR_kb_src_title';
                LJR_title.textContent = '引用资料（按相似度排序）';
                LJR_answer.appendChild(LJR_title);

                LJR_data.sources.forEach(function (LJR_s, LJR_i) {
                    var LJR_src = document.createElement('div');
                    LJR_src.className = 'LJR_kb_src';
                    LJR_src.textContent = (LJR_i + 1) + '. ' + LJR_s.docName +
                        ' 第 ' + LJR_s.chunkIndex + ' 段（相似度 ' + LJR_s.score + '）：' + LJR_s.preview + '…';
                    LJR_answer.appendChild(LJR_src);
                });
            }

            LJR_model.textContent = '模型：' + LJR_data.model + ' · ' + LJR_data.elapsed + ' ms';
            LJR_status.textContent = '就绪（知识库命中 ' + (LJR_data.sources ? LJR_data.sources.length : 0) + ' 段）';
        } catch (LJR_err) {
            console.error('知识库问答失败：', LJR_err);
            LJR_answer.innerHTML = '';
            var LJR_errP = document.createElement('p');
            LJR_errP.className = 'LJR_kb_error';
            LJR_errP.textContent = '失败：' + LJR_err.message;
            LJR_answer.appendChild(LJR_errP);
            LJR_status.textContent = '请求失败';
        } finally {
            LJR_busy = false;
            LJR_ask.disabled = false;
            LJR_ask.textContent = '提问';
        }
    }

    LJR_ask.addEventListener('click', LJR_doAsk);
    LJR_input.addEventListener('keydown', function (LJR_e) {
        if (LJR_e.key === 'Enter' && !LJR_e.shiftKey) {
            LJR_e.preventDefault();
            LJR_doAsk();
        }
    });

    LJR_loadList();
})();
