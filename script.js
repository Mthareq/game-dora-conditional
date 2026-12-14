
        // =========================================================================
        // 1. SISTEM AUDIO EFEK SINTETIS (WEB AUDIO API)
        // =========================================================================
        let soundEnabled = true;
        let bgmEnabled = false;
        let audioCtx = null;
        let bgmAudio = null;

        function getAudioContext() {
            if (!audioCtx) {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (AudioContextClass) {
                    audioCtx = new AudioContextClass();
                }
            }
            if (audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
            return audioCtx;
        }

        function playSound(type) {
            if (!soundEnabled) return;
            try {
                const ctx = getAudioContext();
                if (!ctx) return;

                const now = ctx.currentTime;
                if (type === 'pop') {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(520, now);
                    osc.frequency.exponentialRampToValueAtTime(780, now + 0.09);
                    gain.gain.setValueAtTime(0.14, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.09);
                } else if (type === 'remove') {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(420, now);
                    osc.frequency.exponentialRampToValueAtTime(240, now + 0.11);
                    gain.gain.setValueAtTime(0.12, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.11);
                } else if (type === 'step') {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(640, now);
                    gain.gain.setValueAtTime(0.08, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.07);
                } else if (type === 'win') {
                    const notes = [523.25, 659.25, 783.99, 1046.5];
                    notes.forEach((freq, idx) => {
                        const osc = ctx.createOscillator();
                        const gain = ctx.createGain();
                        osc.type = 'triangle';
                        const start = now + idx * 0.11;
                        osc.frequency.setValueAtTime(freq, start);
                        gain.gain.setValueAtTime(0.16, start);
                        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
                        osc.connect(gain);
                        gain.connect(ctx.destination);
                        osc.start(start);
                        osc.stop(start + 0.25);
                    });
                } else if (type === 'error') {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(210, now);
                    osc.frequency.linearRampToValueAtTime(160, now + 0.22);
                    gain.gain.setValueAtTime(0.11, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.22);
                }
            } catch (e) {
                // Abaikan jika browser membatasi audio sebelum interaksi
            }
        }

        function toggleSound() {
            soundEnabled = !soundEnabled;
            const btn = document.getElementById('sound-toggle');
            if (btn) {
                btn.textContent = soundEnabled ? '🔊' : '🔇';
            }
            if (soundEnabled) playSound('pop');
        }

        // =========================================================================
        // 1B. SISTEM BACKSOUND (BGM) - FILE AUDIO INSTRUMEN
        // =========================================================================
        function updateBgmButton() {
            const btn = document.getElementById('bgm-toggle');
            if (btn) {
                btn.textContent = bgmEnabled ? '🎵' : '🔇';
                btn.className = bgmEnabled
                    ? 'p-2 sm:p-2.5 rounded-2xl bg-purple-200 border-2 border-purple-600 text-purple-900 font-bold transition shadow-sm'
                    : 'p-2 sm:p-2.5 rounded-2xl bg-purple-100 hover:bg-purple-200 border-2 border-purple-400 text-purple-800 font-bold transition shadow-sm';
            }
        }

        function initBgmAudio() {
            bgmAudio = document.getElementById('bgm-audio');
            if (bgmAudio) {
                bgmAudio.loop = true;
                bgmAudio.volume = 0.4;
            }
            updateBgmButton();
        }

        function startBgm() {
            if (!bgmEnabled || !bgmAudio) return;
            bgmAudio.play().catch(() => {
                // Browser membatasi autoplay sebelum interaksi pengguna
            });
        }

        function stopBgm() {
            if (!bgmAudio) return;
            bgmAudio.pause();
            bgmAudio.currentTime = 0;
        }

        function toggleBgm() {
            bgmEnabled = !bgmEnabled;
            updateBgmButton();
            if (bgmEnabled) {
                startBgm();
            } else {
                stopBgm();
            }
        }

        // =========================================================================
        // 2. KONTROL 6 POSE ANIMASI KARAKTER DORA (UNIFIED HIERARCHICAL RIGGING)
        // =========================================================================
        const POSE_INFO = {
            idle:  { label: 'Pose: Diam Tenang' },
            jump:  { label: 'Pose: Melompat Gembira' },
            map:   { label: 'Pose: Memegang Peta' },
            cheer: { label: 'Pose: Selebrasi Kemenangan' },
            sit:   { label: 'Pose: Duduk di Perahu' }
        };

        function setDoraPose(poseName, playEffect = false) {
            const poses = ['idle', 'jump', 'map', 'cheer'];
            poses.forEach(p => {
                const btn = document.getElementById(`pose-btn-${p}`);
                if (btn) {
                    if (p === poseName) btn.classList.add('pose-btn-active');
                    else btn.classList.remove('pose-btn-active');
                }
            });

            const root = document.getElementById('dora-rig-root');
            const shadow = document.getElementById('dora-ground-shadow');
            const armLeft = document.getElementById('dora-arm-left');
            const forearmLeft = document.getElementById('dora-forearm-left');
            const armRight = document.getElementById('dora-arm-right');
            const forearmRight = document.getElementById('dora-forearm-right');
            const legLeft = document.getElementById('dora-leg-left');
            const legRight = document.getElementById('dora-leg-right');
            const mapInBag = document.getElementById('dora-map-in-bag');
            const mapProp = document.getElementById('dora-map-prop');
            const runDust = document.getElementById('dora-run-dust');
            const runSpeed = document.getElementById('dora-run-speed');
            const winSparkles = document.getElementById('dora-win-sparkles');
            const head = document.getElementById('dora-head');
            const eyeGaze = document.getElementById('dora-eye-gaze');
            const hairBack = document.getElementById('dora-hair-back');
            const shinLeft = document.getElementById('dora-shin-left');
            const shinRight = document.getElementById('dora-shin-right');
            const mouthSmile = document.getElementById('dora-mouth-smile');
            const mouthOpen = document.getElementById('dora-mouth-open');

            if (!root) return;

            // Reset seluruh hierarki sendi ke kondisi awal yang bersih
            root.setAttribute('class', 'rig-idle-body');
            shadow.setAttribute('class', '');
            shadow.setAttribute('opacity', '1');
            head.setAttribute('class', 'rig-idle-head');
            eyeGaze.setAttribute('class', '');
            hairBack.setAttribute('class', 'rig-hair-back');
            shinLeft.setAttribute('class', '');
            shinLeft.removeAttribute('transform');
            shinRight.setAttribute('class', '');
            shinRight.removeAttribute('transform');

            armLeft.setAttribute('class', 'dora-arm-joint');
            armLeft.removeAttribute('transform');
            forearmLeft.setAttribute('class', 'dora-arm-joint');
            forearmLeft.removeAttribute('transform');

            armRight.setAttribute('class', 'dora-arm-joint');
            armRight.removeAttribute('transform');
            forearmRight.setAttribute('class', 'dora-arm-joint');
            forearmRight.removeAttribute('transform');

            legLeft.setAttribute('class', '');
            legLeft.removeAttribute('transform');
            legRight.setAttribute('class', '');
            legRight.removeAttribute('transform');

            mapInBag.classList.remove('hidden');
            mapProp.classList.add('hidden');
            runDust.classList.add('hidden');
            runSpeed.classList.add('hidden');
            winSparkles.classList.add('hidden');
            mouthSmile.classList.remove('hidden');
            mouthOpen.classList.add('hidden');

            if (poseName === 'idle') {
                // Berdiri tenang: kedua lengan menggantung wajar di samping tubuh (tidak diangkat)
                armLeft.setAttribute('class', 'dora-arm-joint rig-idle-arm-left');
                forearmLeft.setAttribute('class', 'dora-arm-joint rig-idle-forearm-left');
                armRight.setAttribute('class', 'dora-arm-joint rig-idle-arm-right');
                forearmRight.setAttribute('class', 'dora-arm-joint rig-idle-forearm-right');
            } else if (poseName === 'jump') {
                // Melompat gembira dengan kedua lengan & lengan baju terangkat ke atas secara simetris
                root.setAttribute('class', 'rig-jump-body');
                shadow.setAttribute('class', 'rig-shadow-jump');
                armLeft.setAttribute('transform', 'rotate(-132 85 81)');
                forearmLeft.setAttribute('transform', 'rotate(-14 85 103)');
                armRight.setAttribute('transform', 'rotate(132 51 81)');
                forearmRight.setAttribute('transform', 'rotate(14 51 103)');
                legLeft.setAttribute('transform', 'translate(0, -7) rotate(-14 76 128)');
                legRight.setAttribute('transform', 'translate(0, -5) rotate(18 58 128)');
            } else if (poseName === 'map') {
                // Memegang Peta dengan siku ditekuk lembut dan lengan baju mengikuti arah lengan
                mapInBag.classList.add('hidden');
                mapProp.classList.remove('hidden');
                armLeft.setAttribute('class', 'dora-arm-joint rig-map-arm-left');
                forearmLeft.setAttribute('class', 'dora-arm-joint rig-map-forearm-left');
                armRight.setAttribute('transform', 'rotate(16 51 81)');
                forearmRight.setAttribute('transform', 'rotate(-28 51 103)');
            } else if (poseName === 'cheer') {
                // Selebrasi kemenangan dengan kedua tangan & lengan baju terangkat ceria ke atas
                root.setAttribute('class', 'rig-cheer-body');
                armLeft.setAttribute('class', 'dora-arm-joint rig-cheer-arm-left');
                forearmLeft.setAttribute('transform', 'rotate(-12 85 103)');
                armRight.setAttribute('class', 'dora-arm-joint rig-cheer-arm-right');
                forearmRight.setAttribute('transform', 'rotate(12 51 103)');
                mouthSmile.classList.add('hidden');
                mouthOpen.classList.remove('hidden');
                winSparkles.classList.remove('hidden');
            } else if (poseName === 'sit') {
                // Duduk di dalam perahu: kedua paha menekuk ke depan, betis ke bawah, tangan santai
                shadow.setAttribute('opacity', '0');
                legLeft.setAttribute('transform', 'rotate(-85 77.5 128)');
                shinLeft.setAttribute('transform', 'rotate(55 77.5 143)');
                legRight.setAttribute('transform', 'rotate(-78 57.5 128)');
                shinRight.setAttribute('transform', 'rotate(50 57.5 143)');
                armLeft.setAttribute('transform', 'rotate(-22 85 81)');
                forearmLeft.setAttribute('transform', 'rotate(-36 85 103)');
                armRight.setAttribute('transform', 'rotate(22 51 81)');
                forearmRight.setAttribute('transform', 'rotate(-40 51 103)');
            }

            const info = POSE_INFO[poseName] || POSE_INFO.idle;
            document.getElementById('current-pose-label').textContent = info.label;

            if (playEffect) playSound('pop');
        }

        function previewDoraPose(poseName, withSound) {
            if (isRunning) return;
            setDoraPose(poseName, withSound);
        }

        // =========================================================================
        // 3. DATA 5 STAGE PEMBELAJARAN PYTHON CONDITIONAL
        // =========================================================================
        const STAGES = [
            {
                id: 1,
                title: "Misi 1: Menghentikan Swiper si Rubah!",
                concept: "Konsep: Dasar if",
                defaultPose: "idle",
                story: "Awas! Swiper si Rubah mengendap-endap pada jarak 5 meter (<code>jarak &lt; 10</code>) untuk mencuri Peta dari ransel Dora. Buat kode Python untuk mengecek jarak Swiper dan berseru menghentikannya!",
                variablesText: "jarak = 5  # Swiper mendekat (< 10 meter)",
                hintDefault: "Susun blok <b>if jarak &lt; 10:</b> di atas, lalu tempelkan blok aksi yang menjorok ke dalam (indentasi) di bawahnya!",
                blocks: [
                    { id: "s1_if", code: "if jarak < 10:", type: "if", indent: 0, isCondition: true },
                    { id: "s1_act_win", code: '    katakan("Swiper, jangan mencuri!")', type: "action", indent: 1, isCondition: false },
                    { id: "s1_act_wrong", code: '    diam_saja()', type: "action", indent: 1, isCondition: false }
                ],
                solution: ["s1_if", "s1_act_win"],
                successConcept: "Perintah <b>if</b> hanya berjalan kalau kondisinya benar (<code>5 &lt; 10</code> bernilai <b>True</b>). Jangan lupa, baris di bawah tanda titik dua (<b>:</b>) harus menjorok ke dalam (<i>indentasi</i>).",
                speechWin: ["Swiper, jangan mencuri!", "Oh man! Swiper pun pergi!"],
                validateCustom: (userIds) => {
                    if (userIds.length === 0) return "Workspace masih kosong! Tarik atau klik blok dari Ransel Blok Kode di sebelah kiri.";
                    if (userIds[0] !== "s1_if") return "Setiap percabangan harus diawali dengan kondisi <b>if jarak &lt; 10:</b> terlebih dahulu!";
                    if (userIds.length === 1) return "Setelah <b>if jarak &lt; 10:</b>, kamu harus meletakkan blok aksi yang menjorok ke dalam (indentasi)!";
                    if (userIds.includes("s1_act_wrong")) return "Ups! Kalau Dora <code>diam_saja()</code>, Swiper akan berhasil mencuri Peta! Pilih aksi untuk mengusir Swiper.";
                    if (userIds.length > 2) return "Ada blok berlebih di susunan kodemu. Cukup gunakan 1 kondisi <code>if</code> dan 1 aksi yang tepat.";
                    return null;
                }
            },
            {
                id: 2,
                title: "Misi 2: Menyeberangi Sungai Buaya",
                concept: "Konsep: if - else",
                defaultPose: "map",
                story: "Dora mengecek Peta di tepi sungai! Jembatan kayu sedang rusak (<code>jembatan_rusak = True</code>). Jika jembatan rusak, Dora harus naik perahu. Jika tidak rusak (<code>else</code>), barulah melewati jembatan!",
                variablesText: "jembatan_rusak = True",
                hintDefault: "Gunakan struktur <b>if jembatan_rusak:</b> diikuti aksi naik perahu, lalu <b>else:</b> diikuti aksi lewati jembatan.",
                blocks: [
                    { id: "s2_if", code: "if jembatan_rusak:", type: "if", indent: 0, isCondition: true },
                    { id: "s2_act_boat", code: "    naik_perahu()", type: "action", indent: 1, isCondition: false },
                    { id: "s2_else", code: "else:", type: "else", indent: 0, isCondition: true },
                    { id: "s2_act_bridge", code: "    lewati_jembatan()", type: "action", indent: 1, isCondition: false }
                ],
                solution: ["s2_if", "s2_act_boat", "s2_else", "s2_act_bridge"],
                successConcept: "Struktur <b>if - else</b> punya dua pilihan: bagian <b>if</b> berjalan jika kondisinya benar (<b>True</b>), sedangkan bagian <b>else</b> otomatis berjalan jika kondisinya salah (<b>False</b>).",
                speechWin: ["Jembatan rusak! Kita naik perahu!", "Aman menyeberangi sungai!"],
                validateCustom: (userIds) => {
                    if (userIds.length === 0) return "Susun blok <code>if</code> dan <code>else</code> di Workspace untuk membantu Dora menyeberang!";
                    if (userIds[0] !== "s2_if") return "Mulai susunan kodemu dengan blok kondisi <b>if jembatan_rusak:</b>.";
                    if (userIds[1] === "s2_act_bridge") return "Hati-hati! Jika <code>jembatan_rusak</code> bernilai True dan Dora memilih <code>lewati_jembatan()</code>, Dora bisa terjatuh! Seharusnya naik perahu.";
                    if (userIds[1] !== "s2_act_boat") return "Setelah <b>if jembatan_rusak:</b>, letakkan blok aksi berindentasi <code>naik_perahu()</code>.";
                    if (!userIds.includes("s2_else")) return "Jangan lupa tambahkan blok <b>else:</b> untuk jalur alternatif jika jembatan tidak rusak!";
                    if (userIds[2] !== "s2_else") return "Urutan blok <b>else:</b> belum tepat. Letakkan setelah aksi milik <code>if</code>.";
                    if (userIds[3] !== "s2_act_bridge") return "Setelah <b>else:</b>, masukkan aksi alternatif <code>lewati_jembatan()</code>.";
                    if (userIds.length > 4) return "Terlalu banyak blok! Hapus blok yang tidak diperlukan.";
                    return null;
                }
            },
            {
                id: 3,
                title: "Misi 3: Gerbang Kristal Gua Bintang",
                concept: "Konsep: if - elif - else",
                defaultPose: "map",
                story: "Gerbang Gua Bintang memiliki 3 pintu rahasia sesuai warna kristal yang dibawa Dora! Saat ini Dora memegang kristal berwarna <b>\"ungu\"</b>. Susun pengecekan dari warna merah, lalu ungu (<code>elif</code>), dan sisanya (<code>else</code>).",
                variablesText: 'warna_kristal = "ungu"',
                hintDefault: "Cek kondisi pertama dengan <b>if</b>, kondisi kedua dengan <b>elif</b> (singkatan dari <i>else if</i>), dan pilihan terakhir dengan <b>else:</b>.",
                blocks: [
                    { id: "s3_if", code: 'if warna_kristal == "merah":', type: "if", indent: 0, isCondition: true },
                    { id: "s3_act_left", code: "    buka_pintu_kiri()", type: "action", indent: 1, isCondition: false },
                    { id: "s3_elif", code: 'elif warna_kristal == "ungu":', type: "elif", indent: 0, isCondition: true },
                    { id: "s3_act_mid", code: "    buka_pintu_tengah()", type: "action", indent: 1, isCondition: false },
                    { id: "s3_else", code: "else:", type: "else", indent: 0, isCondition: true },
                    { id: "s3_act_back", code: "    cari_kristal_lagi()", type: "action", indent: 1, isCondition: false }
                ],
                solution: ["s3_if", "s3_act_left", "s3_elif", "s3_act_mid", "s3_else", "s3_act_back"],
                successConcept: "Perintah <b>elif</b> (<i>else if</i>) dipakai untuk mengecek pilihan lain jika kondisi <b>if</b> sebelumnya salah. Tanda <b>==</b> digunakan untuk mengecek apakah nilainya sama.",
                speechWin: ["Kristal ungu cocok!", "Pintu Tengah terbuka!"],
                validateCustom: (userIds) => {
                    if (userIds.length === 0) return "Workspace kosong! Susun blok <code>if</code>, <code>elif</code>, dan <code>else</code>.";
                    if (userIds[0] !== "s3_if") return "Awali pengecekan dengan blok <b>if warna_kristal == \"merah\":</b>.";
                    if (userIds[1] !== "s3_act_left") return "Jika kristal merah, aksinya adalah <code>buka_pintu_kiri()</code>.";
                    if (userIds[2] !== "s3_elif") return "Setelah cabang <code>if</code> pertama, gunakan <b>elif warna_kristal == \"ungu\":</b> untuk mengecek kristal ungu!";
                    if (userIds[3] !== "s3_act_mid") return "Untuk kristal ungu (<code>elif</code>), pasangkan dengan <code>buka_pintu_tengah()</code>.";
                    if (userIds[4] !== "s3_else") return "Tutup rangkaian percabangan dengan blok <b>else:</b> di posisi paling bawah sebelum aksi terakhir.";
                    if (userIds[5] !== "s3_act_back") return "Di dalam blok <b>else:</b>, letakkan aksi <code>cari_kristal_lagi()</code>.";
                    if (userIds.length > 6) return "Ada blok ekstra yang tidak dibutuhkan.";
                    return null;
                }
            },
            {
                id: 4,
                title: "Misi 4: Mengatur Energi Mendaki Bukit",
                concept: "Konsep: Operator >= & elif",
                defaultPose: "idle",
                story: "Perjalanan menanjak butuh pengaturan tenaga! Energi Dora saat ini adalah <b>85</b>. Jika energi <code>&gt;= 80</code> Dora bisa berlari cepat (Pose Run!); jika <code>&gt;= 40</code> Dora berjalan santai; jika kurang dari itu Dora istirahat.",
                variablesText: "energi = 85",
                hintDefault: "Perhatikan urutan angka! Cek syarat terbesar dulu (<code>energi >= 80</code>), lalu <code>elif energi >= 40:</code>, dan terakhir <code>else:</code>.",
                blocks: [
                    { id: "s4_if", code: "if energi >= 80:", type: "if", indent: 0, isCondition: true },
                    { id: "s4_act_run", code: "    berlari_cepat()", type: "action", indent: 1, isCondition: false },
                    { id: "s4_elif", code: "elif energi >= 40:", type: "elif", indent: 0, isCondition: true },
                    { id: "s4_act_walk", code: "    berjalan_santai()", type: "action", indent: 1, isCondition: false },
                    { id: "s4_else", code: "else:", type: "else", indent: 0, isCondition: true },
                    { id: "s4_act_eat", code: "    istirahat_sejenak()", type: "action", indent: 1, isCondition: false }
                ],
                solution: ["s4_if", "s4_act_run", "s4_elif", "s4_act_walk", "s4_else", "s4_act_eat"],
                successConcept: "Tanda <b>&gt;=</b> artinya <i>lebih besar atau sama dengan</i>. Karena <code>energi = 85</code> memenuhi syarat <code>energi &gt;= 80</code>, Dora bisa langsung mendaki bukit!",
                speechWin: ["Energi 85 penuh semangat!", "Ayo berlari ke puncak!"],
                validateCustom: (userIds) => {
                    if (userIds.length === 0) return "Susun kode pengecekan energi Dora di Workspace!";
                    if (userIds[0] === "s4_elif") return "Dalam Python, percabangan tidak boleh dimulai dengan <code>elif</code>! Mulai dengan <b>if energi >= 80:</b>.";
                    if (userIds[0] !== "s4_if") return "Mulai dengan kondisi energi tertinggi: <b>if energi >= 80:</b>.";
                    if (userIds[1] !== "s4_act_run") return "Jika energi >= 80, aksi yang tepat adalah <code>berlari_cepat()</code>.";
                    if (userIds[2] !== "s4_elif") return "Gunakan <b>elif energi >= 40:</b> untuk memeriksa rentang energi menengah.";
                    if (userIds[3] !== "s4_act_walk") return "Dengan energi >= 40, pasangkan aksi <code>berjalan_santai()</code>.";
                    if (userIds[4] !== "s4_else") return "Gunakan <b>else:</b> untuk kondisi ketika energi di bawah 40.";
                    if (userIds[5] !== "s4_act_eat") return "Di dalam <b>else:</b>, letakkan aksi <code>istirahat_sejenak()</code>.";
                    if (userIds.length > 6) return "Terdapat blok berlebih di Workspace.";
                    return null;
                }
            },
            {
                id: 5,
                title: "Misi 5: Puncak Bukit Pelangi (Nested If)",
                concept: "Konsep: Nested if (Percabangan Bersarang)",
                defaultPose: "map",
                story: "Misi terakhir! Dora sudah tiba di depan Gerbang Pelangi (<code>di_depan_gerbang = True</code>). Untuk membukanya, <b>di dalam</b> pengecekan gerbang tersebut, kita juga harus memastikan Dora membawa Peta (<code>punya_peta = True</code>)!",
                variablesText: "di_depan_gerbang = True\npunya_peta = True",
                hintDefault: "Perhatikan tingkat indentasinya! Letakkan <b>if punya_peta:</b> menjorok 1 tingkat di dalam <b>if di_depan_gerbang:</b>, lalu aksinya menjorok 2 tingkat!",
                blocks: [
                    { id: "s5_if_outer", code: "if di_depan_gerbang:", type: "if", indent: 0, isCondition: true },
                    { id: "s5_if_inner", code: "    if punya_peta:", type: "elif", indent: 1, isCondition: true },
                    { id: "s5_act_win", code: "        buka_gerbang_pelangi()", type: "action", indent: 2, isCondition: false },
                    { id: "s5_else_inner", code: "    else:", type: "else", indent: 1, isCondition: true },
                    { id: "s5_act_search", code: "        cari_peta_di_ransel()", type: "action", indent: 2, isCondition: false }
                ],
                solution: ["s5_if_outer", "s5_if_inner", "s5_act_win", "s5_else_inner", "s5_act_search"],
                successConcept: "<b>Nested if</b> adalah perintah <b>if</b> di dalam <b>if</b> lainnya. Setiap masuk ke dalam satu blok baru, baris kodenya juga ikut menjorok lebih dalam.",
                speechWin: ["Gerbang terbuka & Peta lengkap!", "Hore! Kita Menang!"],
                validateCustom: (userIds) => {
                    if (userIds.length === 0) return "Susun blok <b>Nested if</b> untuk membuka Gerbang Pelangi!";
                    if (userIds[0] !== "s5_if_outer") return "Kondisi terluar (indentasi 0) harus <b>if di_depan_gerbang:</b> terlebih dahulu.";
                    if (userIds[1] !== "s5_if_inner") return "Di dalam <code>if di_depan_gerbang:</code>, masukkan kondisi bersarang <b>if punya_peta:</b> (menjorok 1 tingkat).";
                    if (userIds[2] !== "s5_act_win") return "Di dalam <code>if punya_peta:</code> (menjorok 2 tingkat), masukkan aksi <code>buka_gerbang_pelangi()</code>!";
                    if (userIds[3] !== "s5_else_inner") return "Pasangkan <b>else:</b> yang sejajar indentasinya dengan <code>if punya_peta:</code>.";
                    if (userIds[4] !== "s5_act_search") return "Di dalam <code>else:</code> (menjorok 2 tingkat), letakkan <code>cari_peta_di_ransel()</code>.";
                    if (userIds.length > 5) return "Ada blok berlebih di Workspace.";
                    return null;
                }
            }
        ];

        // =========================================================================
        // 4. STATE GAME & INISIALISASI
        // =========================================================================
        let currentStageIndex = 0;
        let highestUnlockedStage = 0;
        let completedStages = new Set();
        let workspaceBlocks = [];
        let isRunning = false;
        let draggedBlockData = null;
        let draggedFromWorkspaceIndex = null;

        window.onload = function () {
            initBgmAudio();
            renderStageNav();
            loadStage(0);
        };

        // =========================================================================
        // 5. RENDER NAVIGASI, STAGE, DAN ADEGAN SVG
        // =========================================================================
        function renderStageNav() {
            const nav = document.getElementById('stage-nav');
            nav.innerHTML = '';
            STAGES.forEach((st, idx) => {
                const isDone = completedStages.has(idx);
                const isCurrent = idx === currentStageIndex;
                const isUnlocked = idx <= highestUnlockedStage;
                const btn = document.createElement('button');
                btn.disabled = !isUnlocked;
                btn.onclick = () => {
                    if (!isRunning && isUnlocked) {
                        playSound('pop');
                        loadStage(idx);
                    }
                };
                btn.className = `w-8 h-8 sm:w-9 sm:h-9 rounded-xl font-bold text-xs sm:text-sm transition flex items-center justify-center border-2 ${
                    !isUnlocked
                        ? 'bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed'
                        : isCurrent
                        ? 'bg-purple-600 text-white border-purple-900 scale-110 shadow-md'
                        : isDone
                        ? 'bg-emerald-500 text-white border-emerald-700 hover:brightness-105'
                        : 'bg-white text-purple-800 border-purple-300 hover:bg-purple-50'
                }`;
                btn.textContent = !isUnlocked ? '🔒' : isDone ? '✓' : st.id;
                btn.title = !isUnlocked
                    ? `Stage ${st.id} Terkunci — selesaikan Stage ${idx} terlebih dahulu`
                    : `Stage ${st.id}: ${st.concept}`;
                nav.appendChild(btn);
            });

            document.getElementById('score-display').textContent = `${completedStages.size * 100} / 500`;
        }

        function loadStage(index) {
            if (index < 0 || index >= STAGES.length) return;
            if (index > highestUnlockedStage) {
                playSound('error');
                setFeedback(
                    '🔒',
                    'Stage Masih Terkunci!',
                    'Pesan dari Si Peta',
                    `Selesaikan <b>Stage ${highestUnlockedStage + 1}</b> terlebih dahulu sebelum melompat ke Stage ${index + 1}!`,
                    'error'
                );
                return;
            }
            currentStageIndex = index;
            workspaceBlocks = [];
            isRunning = false;

            const stage = STAGES[index];
            document.getElementById('stage-badge').textContent = `Stage ${stage.id} dari ${STAGES.length}`;
            document.getElementById('concept-badge').textContent = stage.concept;
            document.getElementById('mission-title').textContent = stage.title;
            document.getElementById('mission-story').innerHTML = stage.story;
            document.getElementById('mission-variables').textContent = stage.variablesText;
            document.getElementById('stage-status-pill').textContent = "Siap Berpetualang";
            document.getElementById('stage-status-pill').className = "text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800";

            setFeedback('🗺️', 'Kata Si Peta (The Map):', 'Petunjuk Misi', stage.hintDefault, 'neutral');
            document.getElementById('next-stage-container').classList.add('hidden');

            resetStageCharacters(stage);
            renderWorkspace();
            renderStageNav();
        }

        function resetStageCharacters(stage) {
            const dora = document.getElementById('dora-char');
            const speech = document.getElementById('stage-speech-bubble');
            const scenery = document.getElementById('stage-scenery-layer');
            const actor = document.getElementById('stage-actor-layer');

            dora.setAttribute('transform', 'translate(95, 195)');
            setDoraPose(stage.defaultPose || 'idle', false);
            speech.setAttribute('opacity', '0');

            scenery.innerHTML = '';
            actor.innerHTML = '';

            if (stage.id === 1) {
                // Stage 1: Latar Hutan Lembah & Tebing Berbatu (Sesuai Gambar Referensi) + Papan Jarak 5m & Swiper
                scenery.innerHTML = `
                    <defs>
                        <linearGradient id="s1Sky" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stop-color="#3898EC"/>
                            <stop offset="55%" stop-color="#68C3F8"/>
                            <stop offset="100%" stop-color="#BCE9FD"/>
                        </linearGradient>
                        <linearGradient id="s1Mesa" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stop-color="#6ECAD0"/>
                            <stop offset="100%" stop-color="#9BE1DF"/>
                        </linearGradient>
                        <linearGradient id="s1GrassTop" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stop-color="#B8E936"/>
                            <stop offset="65%" stop-color="#84CC16"/>
                            <stop offset="100%" stop-color="#4D9E27"/>
                        </linearGradient>
                    </defs>

                    <!-- 1. Langit Biru Cerah & Awan Kumulus Berlapis di Kiri dan Kanan -->
                    <rect x="0" y="0" width="600" height="410" fill="url(#s1Sky)"/>
                    <!-- Awan Kumulus Besar Kiri -->
                    <path d="M-10 155 Q35 90 85 110 Q125 125 160 165 Q205 185 245 225 L-10 250 Z" fill="#BCE9FD" opacity="0.75"/>
                    <path d="M-10 175 Q45 105 95 130 Q135 148 175 188 Q210 212 240 245 L-10 265 Z" fill="#FFFFFF" opacity="0.92"/>
                    <!-- Awan Kumulus Menjulang Kanan -->
                    <path d="M610 15 Q540 20 515 70 Q475 85 455 135 Q405 145 375 185 Q325 195 290 235 L610 255 Z" fill="#BCE9FD" opacity="0.8"/>
                    <path d="M610 42 Q555 48 530 95 Q490 108 468 152 Q418 162 385 198 Q335 208 300 245 L610 265 Z" fill="#FFFFFF" opacity="0.95"/>

                    <!-- 2. Tebing Mesa Berkabut di Kejauhan -->
                    <path d="M95 280 L115 185 L145 180 L175 215 L195 212 L225 275 Z" fill="url(#s1Mesa)"/>
                    <path d="M115 185 L145 180 L152 190 L112 193 Z" fill="#68C868"/>
                    <path d="M175 215 L195 212 L200 220 L172 222 Z" fill="#68C868"/>
                    <!-- Bukit Mesa Tengah & Kanan Jauh -->
                    <path d="M380 285 L392 225 L425 222 L438 285 Z" fill="url(#s1Mesa)"/>
                    <path d="M392 225 L425 222 L428 230 L390 232 Z" fill="#68C868"/>

                    <!-- 3. Lembah Hijau Bertingkat di Latar Tengah -->
                    <path d="M70 295 Q180 265 290 295 T510 275 L510 345 L70 345 Z" fill="#73C96E"/>
                    <path d="M110 315 Q240 282 370 315 T540 295 L540 355 L110 355 Z" fill="#5CB85C"/>
                    <!-- Bukit Berundak Kanan -->
                    <path d="M395 335 L425 275 L505 272 L525 335 Z" fill="#65BC61"/>
                    <path d="M425 275 L505 272 L498 284 L420 286 Z" fill="#9BE134"/>

                    <!-- 4. Tebing Berbatu Kiri & Pohon Hutan -->
                    <g>
                        <!-- Batang Pohon Hutan Kiri -->
                        <path d="M-5 155 Q20 110 15 55 Q35 25 65 0 L42 0 Q18 25 5 55 Q-10 30 -15 5 L-15 155 Z" fill="#2A3447"/>
                        <!-- Kanopi Daun Hutan Kiri Atas -->
                        <path d="M-15 0 L155 0 Q145 35 115 40 Q95 62 65 48 Q35 65 10 45 L-15 55 Z" fill="#2D7A3E"/>
                        <path d="M55 0 L145 0 Q135 28 110 32 Q95 50 75 35 Z" fill="#76C82B"/>
                        <!-- Sulur Tanaman Merambat -->
                        <path d="M32 45 Q28 72 34 95 M92 38 Q96 60 90 78" fill="none" stroke="#4D9E27" stroke-width="2.5" stroke-linecap="round"/>

                        <!-- Susunan Batu Tebing Kiri -->
                        <polygon points="-10,145 68,145 85,185 112,215 128,275 155,315 -10,335" fill="#B59B78"/>
                        <polygon points="-10,145 45,145 55,195 30,245 -10,255" fill="#8C7355"/>
                        <polygon points="48,185 95,192 108,238 62,248" fill="#CDB48C"/>
                        <polygon points="35,248 112,242 132,298 42,308" fill="#A38866"/>
                        <!-- Semak Hijau & Bunga Merah Muda Kecil di Tebing Kiri -->
                        <path d="M-10 142 Q35 128 82 145 Q65 158 35 155 Q12 165 -10 158 Z" fill="#65B82A"/>
                        <path d="M18 138 L12 112 L22 134 L28 106 L30 135 L42 118 L34 139 Z" fill="#3B8E26"/>
                        <path d="M-5 245 Q45 232 78 262 Q95 285 65 308 L-5 312 Z" fill="#469B32"/>
                        <circle cx="32" cy="268" r="3.5" fill="#F472B6"/>
                        <circle cx="52" cy="282" r="3" fill="#F472B6"/>
                        <circle cx="42" cy="296" r="3.5" fill="#F9A8D4"/>
                    </g>

                    <!-- 5. Tebing Berbatu Kanan & Pohon Hutan -->
                    <g>
                        <!-- Batang Pohon Kanan -->
                        <path d="M605 140 Q582 95 588 45 Q570 20 550 0 L570 0 Q588 20 598 45 Q610 25 615 5 L615 140 Z" fill="#2A3447"/>
                        <!-- Kanopi Daun Kanan Atas -->
                        <path d="M615 0 L485 0 Q495 32 520 38 Q535 58 560 45 Q585 60 615 48 Z" fill="#3D8E2B"/>
                        <path d="M565 0 L495 0 Q502 25 524 30 Q538 46 555 34 Z" fill="#8CD42A"/>

                        <!-- Tebing Batu Kanan -->
                        <polygon points="610,140 532,140 518,195 495,245 482,315 610,335" fill="#A68B67"/>
                        <polygon points="610,140 555,140 545,205 572,265 610,275" fill="#7D6448"/>
                        <!-- Semak Hijau Tebing Kanan -->
                        <path d="M610 138 Q565 125 522 142 Q538 156 568 152 Q590 162 610 155 Z" fill="#65B82A"/>
                        <circle cx="515" cy="185" r="24" fill="#5CB82C"/>
                        <circle cx="496" cy="195" r="18" fill="#76C82B"/>
                        <path d="M510 208 Q505 232 512 252" fill="none" stroke="#3B8E26" stroke-width="2.5" stroke-linecap="round"/>
                        <!-- Langkan Rumput Kanan Bawah -->
                        <path d="M610 252 L485 252 L475 268 L515 276 L555 272 L610 282 Z" fill="#65B82A"/>
                    </g>

                    <!-- 6. Dataran Rumput Utama, Jalan Setapak, Batu-Batu & Tebing Bawah -->
                    <g>
                        <!-- Tebing Batu Gelap di Dasar Layar -->
                        <rect x="0" y="348" width="600" height="62" fill="#2A3142"/>
                        <polygon points="25,365 75,355 95,388 45,405" fill="#464E63"/>
                        <polygon points="155,360 225,355 245,395 170,405" fill="#586178"/>
                        <polygon points="275,358 345,362 325,402 265,392" fill="#3E4659"/>
                        <polygon points="415,356 485,360 465,405 405,395" fill="#4D566B"/>

                        <!-- Hamparan Rumput Cerah Limau-Zamrud -->
                        <path d="M-10 322 Q150 315 300 324 Q450 330 610 316 L610 362 Q565 376 535 358 Q495 378 455 360 Q410 382 365 362 Q315 380 270 360 Q220 382 175 360 Q125 380 80 358 Q35 376 -10 360 Z" fill="url(#s1GrassTop)"/>

                        <!-- Jalan Setapak Batu Muda -->
                        <path d="M-10 332 Q160 328 305 338 Q455 344 610 328 L610 336 Q455 352 305 346 Q160 336 -10 340 Z" fill="#E6D8B8"/>

                        <!-- Batu-Batu Bulat di Sepanjang Jalan -->
                        <g>
                            <!-- Batu Besar Kiri -->
                            <path d="M72 336 Q74 312 102 312 Q125 314 130 336 Z" fill="#D6C4A3"/>
                            <path d="M98 313 Q125 314 130 336 L108 336 Q106 322 98 313 Z" fill="#B5A180"/>
                            <!-- Rumpun Rumput Tajam -->
                            <path d="M135 338 L128 308 L142 332 L148 302 L152 334 L164 314 L156 338 Z" fill="#4D9E27"/>
                            <!-- Batu Sedang Kiri-Tengah -->
                            <path d="M168 338 Q172 318 196 318 Q216 320 220 338 Z" fill="#DFCfb0"/>
                            <path d="M194 319 Q216 320 220 338 L202 338 Z" fill="#B8A484"/>
                            <!-- Batu Kecil Tengah -->
                            <ellipse cx="306" cy="336" rx="14" ry="7" fill="#C4C9CE"/>
                            <!-- Batu Kanan -->
                            <path d="M352 338 Q355 316 378 316 Q398 318 402 338 Z" fill="#D6C4A3"/>
                            <path d="M376 317 Q398 318 402 338 L385 338 Z" fill="#B5A180"/>
                        </g>

                        <!-- Rumpun Daun Besar Pojok Kanan Bawah -->
                        <path d="M510 368 Q535 322 575 332 Q595 312 615 325 L615 395 L535 395 Z" fill="#3D8E2B"/>
                        <path d="M532 375 Q555 338 592 346 L585 392 Z" fill="#65B82A"/>
                    </g>

                    <!-- 7. Papan Petunjuk Jarak 5m -->
                    <g transform="translate(275, 252)">
                        <rect x="0" y="30" width="8" height="48" fill="#78350F"/>
                        <rect x="-32" y="6" width="74" height="30" rx="8" fill="#F59E0B" stroke="#78350F" stroke-width="2.5"/>
                        <text x="5" y="25" text-anchor="middle" font-size="11" font-weight="bold" fill="white">JARAK: 5m</text>
                    </g>
                `;
                actor.innerHTML = `
                    <g id="swiper-actor" transform="translate(415, 248)" style="transition: transform 0.8s ease, opacity 0.8s ease;">
                        <path d="M55 65 Q95 45 85 80 Q70 90 50 75 Z" fill="#F97316" stroke="#7C2D12" stroke-width="2"/>
                        <path d="M78 58 Q92 55 85 75 Z" fill="#FFF7ED"/>
                        <ellipse cx="40" cy="62" rx="18" ry="24" fill="#F97316" stroke="#7C2D12" stroke-width="2"/>
                        <ellipse cx="38" cy="64" rx="10" ry="16" fill="#FFEDD5"/>
                        <polygon points="20,35 40,12 60,35 40,48" fill="#F97316" stroke="#7C2D12" stroke-width="2"/>
                        <polygon points="22,25 18,5 32,18" fill="#EA580C" stroke="#7C2D12" stroke-width="1.5"/>
                        <polygon points="58,25 62,5 48,18" fill="#EA580C" stroke="#7C2D12" stroke-width="1.5"/>
                        <rect x="23" y="25" width="34" height="10" rx="5" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.5"/>
                        <circle cx="32" cy="30" r="2.5" fill="white"/>
                        <circle cx="48" cy="30" r="2.5" fill="white"/>
                        <circle cx="40" cy="43" r="3.5" fill="#1E293B"/>
                    </g>
                `;
            } else if (stage.id === 2) {
                // Stage 2: Sungai, Jembatan Rusak, dan Perahu Kuning
                scenery.innerHTML = `
                    <path d="M250 280 Q290 340 240 410 L395 410 Q435 340 385 280 Z" fill="url(#riverGrad)"/>
                    <rect x="245" y="305" width="50" height="14" rx="3" fill="#92400E" transform="rotate(14 245 305)"/>
                    <rect x="345" y="315" width="50" height="14" rx="3" fill="#92400E" transform="rotate(-16 345 315)"/>
                    <text x="320" y="294" text-anchor="middle" font-size="11" font-weight="bold" fill="#DC2626">JEMBATAN RUSAK!</text>
                `;
                actor.innerHTML = `
                    <g id="boat-actor" transform="translate(260, 342)" style="transition: transform 0.9s ease;">
                        <path d="M0 10 L78 10 L64 32 L14 32 Z" fill="#FACC15" stroke="#CA8A04" stroke-width="2.5"/>
                        <rect x="35" y="-12" width="4" height="22" fill="#78350F"/>
                        <polygon points="39,-12 64,0 39,6" fill="#EC4899"/>
                    </g>
                `;
            } else if (stage.id === 3) {
                // Stage 3: Gua Bintang & Gerbang Kristal Ungu
                scenery.innerHTML = `
                    <path d="M350 365 Q350 165 475 165 Q600 165 600 365 Z" fill="#475569"/>
                    <path d="M385 365 Q385 205 475 205 Q565 205 565 365 Z" fill="#1E293B"/>
                `;
                actor.innerHTML = `
                    <g id="cave-door" transform="translate(415, 222)" style="transition: transform 0.8s ease, opacity 0.8s ease;">
                        <rect x="0" y="0" width="120" height="140" rx="14" fill="#7C3AED" stroke="#DDD6FE" stroke-width="4"/>
                        <polygon points="60,25 80,55 60,85 40,55" fill="#E879F9" stroke="white" stroke-width="2"/>
                        <text x="60" y="112" text-anchor="middle" font-size="11" font-weight="bold" fill="#FDE047">PINTU TENGAH</text>
                    </g>
                `;
            } else if (stage.id === 4) {
                // Stage 4: Jalur Menanjak Bukit & Indikator Energi 85
                scenery.innerHTML = `
                    <path d="M180 355 L580 210 L600 210 L600 410 L180 410 Z" fill="#15803D"/>
                    <path d="M180 355 L580 210" stroke="#FDE047" stroke-width="12" stroke-linecap="round"/>
                    <g transform="translate(355, 110)">
                        <rect x="0" y="0" width="195" height="46" rx="12" fill="white" stroke="#F97316" stroke-width="3"/>
                        <text x="97" y="18" text-anchor="middle" font-size="11" font-weight="bold" fill="#9A3412">ENERGI DORA: 85 / 100</text>
                        <rect x="15" y="26" width="165" height="10" rx="5" fill="#E2E8F0"/>
                        <rect x="15" y="26" width="140" height="10" rx="5" fill="#10B981"/>
                    </g>
                `;
                actor.innerHTML = `
                    <g transform="translate(520, 155)">
                        <rect x="0" y="0" width="6" height="55" fill="#78350F"/>
                        <polygon points="6,0 45,12 6,24" fill="#FACC15"/>
                        <text x="22" y="15" text-anchor="middle" font-size="9" font-weight="bold" fill="#78350F">POS 4</text>
                    </g>
                `;
            } else if (stage.id === 5) {
                // Stage 5: Puncak Bukit Pelangi & Gerbang Pelangi
                scenery.innerHTML = `
                    <path d="M260 355 A 180 180 0 0 1 620 355" fill="none" stroke="#EF4444" stroke-width="12" opacity="0.85"/>
                    <path d="M272 355 A 168 168 0 0 1 608 355" fill="none" stroke="#F97316" stroke-width="12" opacity="0.85"/>
                    <path d="M284 355 A 156 156 0 0 1 596 355" fill="none" stroke="#FACC15" stroke-width="12" opacity="0.85"/>
                    <path d="M296 355 A 144 144 0 0 1 584 355" fill="none" stroke="#22C55E" stroke-width="12" opacity="0.85"/>
                    <path d="M308 355 A 132 132 0 0 1 572 355" fill="none" stroke="#3B82F6" stroke-width="12" opacity="0.85"/>
                `;
                actor.innerHTML = `
                    <g id="rainbow-gate" transform="translate(415, 215)" style="transition: transform 0.9s ease, opacity 0.9s ease;">
                        <rect x="0" y="0" width="125" height="145" rx="16" fill="#FACC15" stroke="#EA580C" stroke-width="5"/>
                        <circle cx="62" cy="58" r="24" fill="#7C3AED"/>
                        <text x="62" y="64" text-anchor="middle" font-size="22">🗺️</text>
                        <text x="62" y="110" text-anchor="middle" font-size="11" font-weight="bold" fill="#7C2D12">GERBANG</text>
                        <text x="62" y="125" text-anchor="middle" font-size="11" font-weight="bold" fill="#7C2D12">PELANGI</text>
                    </g>
                `;
            }
        }

        // =========================================================================
        // 6. RENDER TOOLBOX & WORKSPACE (DRAG-AND-DROP + KLIK INTERAKTIF)
        // =========================================================================
        function renderToolbox(stage) {
            const container = document.getElementById('toolbox-container');
            container.innerHTML = '';

            // Blok yang sudah dipindah ke workspace tidak ditampilkan lagi di ransel
            const usedIds = new Set(workspaceBlocks.map(b => b.id));
            const available = stage.blocks.filter(b => !usedIds.has(b.id));
            const shuffled = [...available].sort((a, b) => a.code.length - b.code.length);

            if (shuffled.length === 0) {
                container.innerHTML = `
                    <div class="text-center text-slate-400 py-5 px-2">
                        <div class="text-2xl mb-1">🎒✨</div>
                        <p class="text-xs font-semibold">Semua blok sudah terangkat!</p>
                        <p class="text-[11px] mt-1">Klik blok di Susunan Kode untuk mengembalikannya ke ransel.</p>
                    </div>
                `;
                return;
            }

            shuffled.forEach(block => {
                const el = createBlockElement(block, false, null);
                container.appendChild(el);
            });
        }

        function clearDragVisualState() {
            document.body.classList.remove('dragging-block');
            document.querySelectorAll('.scratch-block.block-being-dragged').forEach(el => {
                el.classList.remove('opacity-50', 'block-being-dragged');
            });
        }

        function renderWorkspace() {
            clearDragVisualState();
            const dropzone = document.getElementById('workspace-dropzone');
            const placeholder = document.getElementById('workspace-placeholder');

            Array.from(dropzone.children).forEach(child => {
                if (child.id !== 'workspace-placeholder') {
                    dropzone.removeChild(child);
                }
            });

            if (workspaceBlocks.length === 0) {
                placeholder.classList.remove('hidden');
            } else {
                placeholder.classList.add('hidden');
                workspaceBlocks.forEach((block, index) => {
                    const el = createBlockElement(block, true, index);
                    el.id = `ws-block-${index}`;
                    dropzone.appendChild(el);
                });
            }

            // Ransel ikut diperbarui supaya blok yang dipindah benar-benar hilang dari sana
            renderToolbox(STAGES[currentStageIndex]);
        }

        function createBlockElement(block, inWorkspace, wsIndex) {
            const div = document.createElement('div');
            const colorClass = `block-${block.type}`;
            const indentClass = inWorkspace ? `indent-${block.indent}` : '';

            div.className = `scratch-block ${colorClass} ${indentClass}`;
            div.draggable = true;

            const displayCode = block.code.trim();

            div.innerHTML = `
                <span class="truncate">${escapeHtml(displayCode)}</span>
                <span class="text-xs bg-black/20 px-2 py-0.5 rounded-lg shrink-0">
                    ${inWorkspace ? '✕' : '+'}
                </span>
            `;

            div.addEventListener('dragstart', (e) => {
                if (isRunning) {
                    e.preventDefault();
                    return;
                }
                draggedBlockData = block;
                draggedFromWorkspaceIndex = inWorkspace ? wsIndex : null;
                e.dataTransfer.effectAllowed = 'move';
                // Tandai body agar efek hover pada blok lain dimatikan selama drag
                document.body.classList.add('dragging-block');
                setTimeout(() => div.classList.add('opacity-50', 'block-being-dragged'), 0);
            });

            div.addEventListener('dragend', () => {
                clearDragVisualState();
                draggedBlockData = null;
                draggedFromWorkspaceIndex = null;
            });

            if (inWorkspace) {
                div.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    div.style.borderTop = '3px solid #FACC15';
                });
                div.addEventListener('dragleave', () => {
                    div.style.borderTop = '';
                });
                div.addEventListener('drop', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    div.style.borderTop = '';
                    handleDropAtPosition(wsIndex);
                });
            }

            div.addEventListener('click', () => {
                if (isRunning) return;
                if (!inWorkspace) {
                    addBlockToWorkspace(block);
                } else {
                    removeBlockFromWorkspace(wsIndex);
                }
            });

            return div;
        }

        function handleDragOver(e) {
            e.preventDefault();
            document.getElementById('workspace-dropzone').classList.add('drop-zone-active');
        }

        function handleDragLeave(e) {
            document.getElementById('workspace-dropzone').classList.remove('drop-zone-active');
        }

        function handleDropOnWorkspace(e) {
            e.preventDefault();
            document.getElementById('workspace-dropzone').classList.remove('drop-zone-active');
            if (!draggedBlockData || isRunning) return;

            if (draggedFromWorkspaceIndex !== null) {
                const moved = workspaceBlocks.splice(draggedFromWorkspaceIndex, 1)[0];
                workspaceBlocks.push(moved);
                playSound('pop');
                renderWorkspace();
            } else {
                addBlockToWorkspace(draggedBlockData);
            }
        }

        function handleDropAtPosition(targetIndex) {
            document.getElementById('workspace-dropzone').classList.remove('drop-zone-active');
            if (!draggedBlockData || isRunning) return;

            if (draggedFromWorkspaceIndex !== null) {
                const moved = workspaceBlocks.splice(draggedFromWorkspaceIndex, 1)[0];
                workspaceBlocks.splice(targetIndex, 0, moved);
            } else {
                workspaceBlocks.splice(targetIndex, 0, { ...draggedBlockData });
            }
            playSound('pop');
            renderWorkspace();
        }

        function addBlockToWorkspace(block) {
            workspaceBlocks.push({ ...block });
            playSound('pop');
            renderWorkspace();
        }

        function removeBlockFromWorkspace(index) {
            workspaceBlocks.splice(index, 1);
            playSound('remove');
            renderWorkspace();
        }

        function resetWorkspace() {
            if (isRunning) return;
            workspaceBlocks = [];
            playSound('remove');
            renderWorkspace();
            const stage = STAGES[currentStageIndex];
            resetStageCharacters(stage);
            setFeedback('🗺️', 'Kata Si Peta (The Map):', 'Workspace Direset', stage.hintDefault, 'neutral');
            document.getElementById('next-stage-container').classList.add('hidden');
        }

        // =========================================================================
        // 7. EKSEKUSI KODE (STEP-BY-STEP) & ANIMASI POSE OTOMATIS
        // =========================================================================
        async function runCode() {
            if (isRunning) return;
            const stage = STAGES[currentStageIndex];
            const userIds = workspaceBlocks.map(b => b.id);

            resetStageCharacters(stage);
            document.getElementById('next-stage-container').classList.add('hidden');

            if (userIds.length === 0) {
                playSound('error');
                triggerConfusedAnimation();
                setFeedback('🎒', 'Kata Backpack:', 'Kode Masih Kosong!', 'Ayo tarik atau klik blok kode Python dari Ransel di sebelah kiri sebelum menekan tombol RUN!', 'error');
                return;
            }

            isRunning = true;
            const runBtn = document.getElementById('run-btn');
            runBtn.classList.add('opacity-60', 'cursor-not-allowed');
            document.getElementById('stage-status-pill').textContent = "Menjalankan Kode...";
            document.getElementById('stage-status-pill').className = "text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800";

            // Animasi highlight baris demi baris pada workspace
            for (let i = 0; i < workspaceBlocks.length; i++) {
                const el = document.getElementById(`ws-block-${i}`);
                if (el) {
                    el.classList.add('executing-block');
                    playSound('step');
                    await sleep(400);
                    el.classList.remove('executing-block');
                }
            }

            const customError = stage.validateCustom(userIds, workspaceBlocks);
            const isExactMatch = JSON.stringify(userIds) === JSON.stringify(stage.solution);

            if (!customError && isExactMatch) {
                // BERHASIL!
                playSound('win');
                completedStages.add(currentStageIndex);
                highestUnlockedStage = Math.max(
                    highestUnlockedStage,
                    Math.min(STAGES.length - 1, currentStageIndex + 1)
                );
                renderStageNav();
                triggerSuccessAnimation(stage);

                const feedbackHtml = `
                    <p class="font-bold text-emerald-800 mb-1.5">🎉 Hebat! Susunan kode Python kamu sudah tepat!</p>
                    <p class="text-slate-700">${stage.successConcept}</p>
                `;
                setFeedback('🌟', 'Berhasil! Misi Selesai!', '+100 Bintang Petualangan', feedbackHtml, 'success');

                document.getElementById('stage-status-pill').textContent = "Misi Berhasil! ✓";
                document.getElementById('stage-status-pill').className = "text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500 text-white";

                const nextContainer = document.getElementById('next-stage-container');
                const nextBtn = document.getElementById('next-stage-btn');
                nextContainer.classList.remove('hidden');

                if (currentStageIndex === STAGES.length - 1) {
                    nextBtn.innerHTML = '<span>🏆 Lihat Sertifikat Kemenangan Akhir!</span>';
                } else {
                    nextBtn.innerHTML = '<span>🌟 Lanjut ke Stage Berikutnya! ➔</span>';
                }
            } else {
                // SALAH / PERLU PERBAIKAN
                playSound('error');
                triggerConfusedAnimation();
                const errorMsg = customError || "Urutan blok atau kondisi percabangannya masih kurang tepat. Periksa kembali variabel di kotak hitam!";
                setFeedback('🗺️', 'Ups! Coba Periksa Lagi:', 'Pesan dari Si Peta', errorMsg, 'error');

                document.getElementById('stage-status-pill').textContent = "Perlu Perbaikan";
                document.getElementById('stage-status-pill').className = "text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800";
            }

            isRunning = false;
            runBtn.classList.remove('opacity-60', 'cursor-not-allowed');
        }

        function triggerConfusedAnimation() {
            setDoraPose('idle', false);
            const root = document.getElementById('dora-rig-root');
            root.setAttribute('class', 'anim-confused');

            const speech = document.getElementById('stage-speech-bubble');
            document.getElementById('speech-text-1').textContent = "Hmm, kodenya belum tepat...";
            document.getElementById('speech-text-2').textContent = "Ayo perbaiki susunannya!";
            speech.setAttribute('opacity', '1');
        }

        function triggerSuccessAnimation(stage) {
            const dora = document.getElementById('dora-char');
            const speech = document.getElementById('stage-speech-bubble');

            document.getElementById('speech-text-1').textContent = stage.speechWin[0];
            document.getElementById('speech-text-2').textContent = stage.speechWin[1];
            speech.setAttribute('opacity', '1');

            if (stage.id === 1) {
                // Pose Diam Mengusir Swiper lalu Selebrasi!
                setDoraPose('idle', false);
                const swiper = document.getElementById('swiper-actor');
                if (swiper) {
                    swiper.setAttribute('transform', 'translate(630, 235)');
                    swiper.setAttribute('opacity', '0');
                }
                setTimeout(() => {
                    setDoraPose('cheer', false);
                    dora.setAttribute('transform', 'translate(190, 185)');
                }, 650);
            } else if (stage.id === 2) {
                // Duduk di Perahu, berlayar menyeberangi sungai, lalu Selebrasi di seberang!
                const boat = document.getElementById('boat-actor');
                setDoraPose('sit', false);
                dora.setAttribute('transform', 'translate(226, 218)');
                setTimeout(() => {
                    if (boat) boat.setAttribute('transform', 'translate(350, 342)');
                    dora.setAttribute('transform', 'translate(316, 218)');
                }, 700);
                setTimeout(() => {
                    dora.setAttribute('transform', 'translate(415, 195)');
                    setDoraPose('cheer', false);
                }, 1650);
            } else if (stage.id === 3) {
                // Pose Pegang Peta membuka pintu lalu Melompat Gembira masuk gua!
                setDoraPose('map', false);
                const door = document.getElementById('cave-door');
                if (door) {
                    door.setAttribute('transform', 'translate(415, 100)');
                    door.setAttribute('opacity', '0.15');
                }
                setTimeout(() => {
                    setDoraPose('jump', false);
                    dora.setAttribute('transform', 'translate(410, 195)');
                }, 600);
            } else if (stage.id === 4) {
                // Pose mendaki bukit lalu Selebrasi di Pos 4!
                setDoraPose('jump', false);
                dora.setAttribute('transform', 'translate(430, 110)');
                setTimeout(() => {
                    setDoraPose('cheer', false);
                }, 850);
            } else if (stage.id === 5) {
                // Pose Pegang Peta membuka Gerbang Pelangi lalu Melompat Kemenangan!
                setDoraPose('map', false);
                const gate = document.getElementById('rainbow-gate');
                if (gate) {
                    gate.setAttribute('transform', 'translate(415, 80)');
                    gate.setAttribute('opacity', '0.1');
                }
                setTimeout(() => {
                    setDoraPose('jump', false);
                    dora.setAttribute('transform', 'translate(410, 195)');
                }, 650);
            }
        }

        function setFeedback(avatar, title, subtitle, htmlMessage, mode) {
            const panel = document.getElementById('feedback-panel');
            const msgBox = document.getElementById('feedback-message');
            document.getElementById('mentor-avatar').textContent = avatar;
            document.getElementById('feedback-title').textContent = title;
            document.getElementById('feedback-subtitle').textContent = subtitle;
            msgBox.innerHTML = htmlMessage;

            if (mode === 'error') {
                panel.className = "bg-white/95 rounded-3xl shadow-lg border-4 border-rose-500 p-4 flex-1 flex flex-col justify-between transition-all";
                msgBox.className = "bg-rose-50 border-2 border-rose-200 rounded-2xl p-3.5 text-sm text-rose-900 leading-relaxed";
            } else if (mode === 'success') {
                panel.className = "bg-white/95 rounded-3xl shadow-lg border-4 border-emerald-500 p-4 flex-1 flex flex-col justify-between transition-all";
                msgBox.className = "bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3.5 text-sm text-emerald-950 leading-relaxed";
            } else {
                panel.className = "bg-white/95 rounded-3xl shadow-lg border-4 border-purple-400 p-4 flex-1 flex flex-col justify-between transition-all";
                msgBox.className = "bg-purple-50 border-2 border-purple-200 rounded-2xl p-3.5 text-sm text-slate-700 leading-relaxed";
            }
        }

        function goToNextStage() {
            playSound('pop');
            if (currentStageIndex < STAGES.length - 1) {
                loadStage(currentStageIndex + 1);
            } else {
                document.getElementById('final-score-text').textContent = `${completedStages.size * 100} / 500`;
                const modal = document.getElementById('victory-modal');
                modal.classList.remove('hidden');
                modal.classList.add('flex');
                playSound('win');
            }
        }

        function restartWholeGame() {
            playSound('pop');
            completedStages.clear();
            highestUnlockedStage = 0;
            const modal = document.getElementById('victory-modal');
            modal.classList.add('hidden');
            modal.classList.remove('flex');
            loadStage(0);
        }

        // =========================================================================
        // 8. PETA PETUALANGAN INTERAKTIF (ANTI-SKIP LEVEL)
        // =========================================================================
        const MAP_LOCATIONS = [
            { name: 'Hutan Awal', icon: '🌳' },
            { name: 'Sungai & Perahu', icon: '⛵' },
            { name: 'Gua Bintang', icon: '🕳️' },
            { name: 'Bukit Terjal', icon: '⛰️' },
            { name: 'Gerbang Pelangi', icon: '🌈' }
        ];

        function openMapModal() {
            if (isRunning) return;
            playSound('pop');
            renderAdventureMap();
            const modal = document.getElementById('map-modal');
            if (modal) {
                modal.classList.remove('hidden');
                modal.classList.add('flex');
            }
        }

        function closeMapModal() {
            const modal = document.getElementById('map-modal');
            if (modal) {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
            }
        }

        function renderAdventureMap() {
            const container = document.getElementById('adventure-map-container');
            const progressText = document.getElementById('map-progress-text');
            if (!container) return;

            if (progressText) {
                progressText.textContent = `Terbuka: ${highestUnlockedStage + 1} / ${STAGES.length}`;
            }

            // Segmen jalur lengkung ala Peta Dora di antara 5 pos
            const pathSegments = [
                { d: 'M64 132 Q125 65 186 112', unlocked: highestUnlockedStage >= 1 },
                { d: 'M186 112 Q250 155 312 86', unlocked: highestUnlockedStage >= 2 },
                { d: 'M312 86 Q375 35 438 112', unlocked: highestUnlockedStage >= 3 },
                { d: 'M438 112 Q500 155 560 72', unlocked: highestUnlockedStage >= 4 }
            ];

            const svgPaths = pathSegments.map(seg => `
                <path d="${seg.d}"
                      fill="none"
                      stroke="${seg.unlocked ? '#EF4444' : '#94A3B8'}"
                      stroke-width="6"
                      stroke-dasharray="${seg.unlocked ? '10,6' : '7,7'}"
                      stroke-linecap="round" />
            `).join('');

            const nodesHtml = STAGES.map((st, idx) => {
                const isDone = completedStages.has(idx);
                const isCurrent = idx === currentStageIndex;
                const isUnlocked = idx <= highestUnlockedStage;
                const loc = MAP_LOCATIONS[idx] || { name: `Stage ${st.id}`, icon: '📍' };

                let nodeClasses = 'bg-white/85 border-slate-400 text-slate-500 cursor-not-allowed opacity-80';
                let statusBadge = '<span class="text-[11px] font-bold text-slate-500">🔒 Terkunci</span>';
                let badgeCircle = '🔒';

                if (isDone) {
                    nodeClasses = 'bg-emerald-50/95 border-emerald-600 text-emerald-950 hover:bg-emerald-100 cursor-pointer shadow-md hover:-translate-y-0.5';
                    statusBadge = '<span class="text-[11px] font-bold text-emerald-700">✓ Selesai</span>';
                    badgeCircle = '✓';
                } else if (isUnlocked) {
                    nodeClasses = 'bg-amber-50 border-orange-500 text-amber-950 hover:bg-orange-100 cursor-pointer shadow-lg map-node-active';
                    statusBadge = isCurrent
                        ? '<span class="text-[11px] font-bold text-red-600">📍 Posisi Dora</span>'
                        : '<span class="text-[11px] font-bold text-orange-700">▶ Buka Misi</span>';
                    badgeCircle = loc.icon;
                }

                // Posisi zig-zag seperti jalur peta kartun Dora
                const offsetClass = idx % 2 === 1 ? 'sm:mt-12' : 'sm:mt-2';

                return `
                    <button type="button"
                        ${isUnlocked ? '' : 'disabled'}
                        onclick="selectStageFromMap(${idx})"
                        title="${isUnlocked ? `Buka Stage ${st.id}: ${loc.name}` : `Terkunci — selesaikan Stage ${idx} dulu!`}"
                        class="relative z-10 flex flex-col items-center text-center p-2.5 rounded-2xl border-2 backdrop-blur-[1px] transition ${nodeClasses} ${offsetClass}">
                        <div class="w-11 h-11 rounded-full flex items-center justify-center text-lg font-bold mb-1 border-2 shadow-sm ${
                            isDone
                                ? 'bg-emerald-500 text-white border-emerald-800'
                                : isUnlocked
                                ? 'bg-orange-500 text-white border-orange-800'
                                : 'bg-slate-300 text-slate-600 border-slate-500'
                        }">
                            ${badgeCircle}
                        </div>
                        <span class="text-xs font-bold leading-tight">Pos ${st.id}</span>
                        <span class="text-[11px] font-bold leading-tight mt-0.5">${loc.name}</span>
                        <span class="text-[10px] bg-amber-100/90 text-amber-900 px-1.5 py-0.5 rounded-md mt-1 border border-amber-300">${st.concept.replace('Konsep: ', '')}</span>
                        <div class="mt-1">${statusBadge}</div>
                    </button>
                `;
            }).join('');

            container.innerHTML = `
                <!-- Latar Lanskap Kartun Peta Dora (Bukit, Sungai, Hutan, Gunung, Pelangi) -->
                <svg class="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 624 220" preserveAspectRatio="none">
                    <!-- Langit & Padang Rumput Hangat -->
                    <rect width="624" height="220" fill="#BEF264"/>
                    <path d="M0 55 Q155 18 310 52 T624 40 L624 0 L0 0 Z" fill="#BAE6FD"/>
                    <!-- Bukit Hijau -->
                    <path d="M0 140 Q140 80 280 135 T624 125 L624 220 L0 220 Z" fill="#86EFAC"/>
                    <!-- Sungai Biru Berkelok di Sekitar Pos 2 -->
                    <path d="M165 48 Q210 110 175 220 L225 220 Q255 110 208 48 Z" fill="#38BDF8" opacity="0.85"/>
                    <!-- Gunung/Bukit di Sekitar Pos 4 -->
                    <polygon points="395,120 438,50 482,120" fill="#A8A29E"/>
                    <polygon points="424,73 438,50 452,73 443,69 438,75 433,69" fill="#F8FAFC"/>
                    <!-- Pelangi di Sekitar Pos 5 -->
                    <path d="M518 66 A42 42 0 0 1 602 66" fill="none" stroke="#EF4444" stroke-width="5" opacity="0.75"/>
                    <path d="M524 66 A36 36 0 0 1 596 66" fill="none" stroke="#FACC15" stroke-width="5" opacity="0.75"/>
                    <path d="M530 66 A30 30 0 0 1 590 66" fill="none" stroke="#38BDF8" stroke-width="5" opacity="0.75"/>
                    <!-- Jalur Merah Putus-putus Khas Peta Dora -->
                    <g class="hidden sm:inline">${svgPaths}</g>
                </svg>
                <div class="relative grid grid-cols-2 sm:grid-cols-5 gap-3 items-start p-3 sm:p-4 min-h-[210px]">
                    ${nodesHtml}
                </div>
            `;
        }

        function selectStageFromMap(idx) {
            if (idx > highestUnlockedStage) {
                playSound('error');
                return;
            }
            playSound('pop');
            closeMapModal();
            loadStage(idx);
        }

        function sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }

        function escapeHtml(str) {
            return str
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;");
        }
    