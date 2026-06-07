/**
 * Virtual Birthday Bash - Personal Surprises Logic for Pallavi
 */

document.addEventListener('DOMContentLoaded', () => {
    // Canvas & Animation Particles
    let canvas, ctx;
    let particles = [];
    let animationId = null;

    // Hardcoded Pallavi Surprise Parameters
    let cardState = {
        name: 'Pallavi',
        vibe: 'romantic',
        cake: 'strawberry',
        audio: 'sweet',
        gif: 'cute'
    };

    // Preselected cute GIFs (Official stable direct GIPHY media link to completely avoid "This content is not available" issues)


    // UI Cache Elements
    const body = document.body;
    const soundBtn = document.getElementById('soundBtn');

    // Screens
    const screenLanding = document.getElementById('screenLanding');
    const screenBalloons = document.getElementById('screenBalloons');
    const screenCandles = document.getElementById('screenCandles');
    const screenSlice = document.getElementById('screenSlice');
    const screenWish = document.getElementById('screenWish');
    const screenBouquet = document.getElementById('screenBouquet');
    const screenEnvelope = document.getElementById('screenEnvelope');
    const screenLetter = document.getElementById('screenLetter');
    const screenGallery = document.getElementById('screenGallery');

    // Portal Controls
    const btnYes = document.getElementById('btnYes');
    const btnNo = document.getElementById('btnNo');

    // ==========================================================================
    // INITIALIZATION
    // ==========================================================================
    initApp();

    function initApp() {
        setupCanvas();
        generateFloatingHeartsLoop();
        setupLightbox();
        setupEventListeners();

        // Background keying removal helper for chibi bears PNG
        const bearsImg = document.querySelector('.bears-illustration');
        if (bearsImg) {
            removeImageBackground(bearsImg);
        }

        // Background keying removal helper for rose & sunflower bouquet
        const bouquetImg = document.querySelector('.bouquet-illustration');
        if (bouquetImg) {
            removeImageBackground(bouquetImg);
        }

        // Background keying removal helper for elegant envelope graphic
        const envelopeImg = document.querySelector('.envelope-graphic');
        if (envelopeImg) {
            removeImageBackground(envelopeImg);
        }
    }

    function removeImageBackground(imgElement) {
        const process = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = imgElement.naturalWidth || imgElement.width;
            canvas.height = imgElement.naturalHeight || imgElement.height;

            ctx.drawImage(imgElement, 0, 0);
            try {
                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imgData.data;

                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];

                    // If pixel is white or extremely close to white, make it transparent
                    if (r > 238 && g > 238 && b > 238) {
                        data[i + 3] = 0; // Transparent alpha
                    }
                }

                ctx.putImageData(imgData, 0, 0);
                imgElement.src = canvas.toDataURL("image/png");
            } catch (e) {
                console.warn("Canvas background removal CORS check or error:", e);
            }
        };

        if (imgElement.complete) {
            process();
        } else {
            imgElement.addEventListener('load', process);
        }
    }

    function setupCanvas() {
        canvas = document.getElementById('effectsCanvas');
        if (canvas) {
            ctx = canvas.getContext('2d');
            resizeCanvas();
            window.addEventListener('resize', resizeCanvas);
        }
    }

    function resizeCanvas() {
        if (canvas) {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
    }

    function setupEventListeners() {
        // Sound toggle button
        if (soundBtn) {
            soundBtn.addEventListener('click', () => {
                const isMuted = soundBtn.getAttribute('data-muted') === 'true';
                soundBtn.setAttribute('data-muted', !isMuted);
                soundBtn.innerHTML = !isMuted ? '🔇' : '🔊';
                if (window.soundManager) {
                    window.soundManager.setMuted(!isMuted);
                }
            });
        }

        // --- PORTAL INTERACTIVE ACTION: Yes / No ---
        if (btnYes) {
            btnYes.addEventListener('click', () => {
                // Initialize sound and play
                if (window.soundManager) {
                    window.soundManager.init();
                    window.soundManager.resume();
                    window.soundManager.startSong(cardState.audio);
                }

                // Transition DIRECTLY to balloon popping screen!
                startBalloonPopStage();
            });
        }

        // SMOOTH EVASIVE "NO" BUTTON (Glides elegantly away from cursor/finger)
        if (btnNo) {
            let currentX = null;
            let currentY = null;
            // Responsive threat radius: smaller on mobile screens so it feels natural
            const threshold = window.innerWidth < 480 ? 75 : 110;

            const moveAway = (mouseX, mouseY) => {
                const rect = btnNo.getBoundingClientRect();

                // Track button center relative to flow if not fixed yet
                const currentButtonX = currentX !== null ? currentX : rect.left;
                const currentButtonY = currentY !== null ? currentY : rect.top;

                const btnCenterX = currentButtonX + rect.width / 2;
                const btnCenterY = currentButtonY + rect.height / 2;

                const dx = btnCenterX - mouseX;
                const dy = btnCenterY - mouseY;
                const distance = Math.hypot(dx, dy);

                if (distance < threshold) {
                    // Initialize coordinates and make it fixed ONLY when threat is triggered!
                    if (currentX === null || currentY === null) {
                        currentX = rect.left;
                        currentY = rect.top;

                        // Create placeholder to preserve layout flow and prevent btnYes from jumping/overlapping
                        const placeholder = document.createElement('div');
                        placeholder.style.width = `${rect.width}px`;
                        placeholder.style.height = `${rect.height}px`;
                        placeholder.style.visibility = 'hidden';
                        placeholder.style.pointerEvents = 'none';
                        placeholder.id = 'btnNoPlaceholder';
                        // Keep buttons in row by inserting placeholder next to No
                        btnNo.parentNode.insertBefore(placeholder, btnNo.nextSibling);

                        btnNo.style.position = 'fixed';
                        btnNo.style.margin = '0';
                        btnNo.style.left = `${currentX}px`;
                        btnNo.style.top = `${currentY}px`;
                        btnNo.classList.add('teleport');
                    }

                    // Push direction angle (away from cursor)
                    let angle = distance === 0 ? Math.random() * Math.PI * 2 : Math.atan2(dy, dx);

                    // Responsive smooth slide step
                    const pushDistance = window.innerWidth < 480 ? 75 : 110;

                    // Bound checks to ensure we never overlap with btnYes (which is on the left)
                    const yesRect = btnYes.getBoundingClientRect();
                    const proposedLeft = currentX + Math.cos(angle) * pushDistance;

                    // If pushing towards btnYes, redirect angle to push vertically or right
                    if (proposedLeft < yesRect.right + 15) {
                        if (dy > 0) {
                            angle = Math.PI / 2; // Straight down
                        } else if (dy < 0) {
                            angle = -Math.PI / 2; // Straight up
                        } else {
                            angle = 0; // Straight right
                        }
                    }

                    let targetX = currentX + Math.cos(angle) * pushDistance;
                    let targetY = currentY + Math.sin(angle) * pushDistance;

                    // Keep inside active screen boundaries
                    const maxX = window.innerWidth - rect.width - 25;
                    const maxY = window.innerHeight - rect.height - 25;

                    // Ensure left bound is always to the right of btnYes with a safe margin
                    const minX = Math.min(yesRect.right + 15, maxX);

                    targetX = Math.max(minX, Math.min(maxX, targetX));
                    targetY = Math.max(25, Math.min(maxY, targetY));

                    currentX = targetX;
                    currentY = targetY;

                    btnNo.style.left = `${currentX}px`;
                    btnNo.style.top = `${currentY}px`;
                }
            };

            // Global cursor movement tracker
            document.addEventListener('mousemove', (e) => {
                moveAway(e.clientX, e.clientY);
            });

            // Mobile/tablet touch evasive trigger
            btnNo.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const touch = e.touches[0];
                moveAway(touch.clientX, touch.clientY);
            }, { passive: false });

            btnNo.addEventListener('click', (e) => {
                e.preventDefault();
            });
        }
    }

    // ==========================================================================
    // FLOATING HEART PARTICLES GENERATOR
    // ==========================================================================
    function generateFloatingHeartsLoop() {
        const container = document.getElementById('heartsContainer');
        if (!container) return;

        const heartSymbols = ['❤️', '💖', '💝', '💕', '♥', '🌸'];

        setInterval(() => {
            const h = document.createElement('div');
            h.className = 'heart-particle';

            const symbol = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
            h.innerText = symbol;

            // Randomizing particles styling
            const left = Math.random() * 100;
            const size = Math.random() * 14 + 12; // 12px to 26px
            const drift = Math.random() * 160 - 80; // -80px to 80px drift
            const spin = Math.random() * 270 + 90; // 90deg to 360deg
            const duration = Math.random() * 5 + 6; // 6s to 11s float speed
            const peakOpacity = Math.random() * 0.45 + 0.25;

            h.style.left = `${left}%`;
            h.style.setProperty('--size', `${size}px`);
            h.style.setProperty('--drift', `${drift}px`);
            h.style.setProperty('--spin', `${spin}deg`);
            h.style.setProperty('--peak-opacity', peakOpacity);
            h.style.animationDuration = `${duration}s`;

            container.appendChild(h);

            // Auto-cleanup
            setTimeout(() => {
                h.remove();
            }, duration * 1000);

        }, 400);
    }

    function showScreen(targetScreen) {
        const screens = [
            screenLanding, screenBalloons, screenCandles,
            screenSlice, screenWish, screenBouquet,
            screenEnvelope, screenLetter, screenGallery
        ];

        screens.forEach(screen => {
            if (screen) screen.classList.remove('active');
        });

        if (targetScreen) {
            targetScreen.classList.add('active');
        }
    }

    // ==========================================================================
    // RECIPIENT SURPRISE EXPERIENCE STAGES
    // ==========================================================================
    function launchRecipientExperience() {
        showScreen(screenGreeting);

        const envelopeWrapper = document.getElementById('envelopeWrapper');
        if (envelopeWrapper) {
            envelopeWrapper.onclick = () => {
                if (window.soundManager) {
                    window.soundManager.init();
                    window.soundManager.resume();
                }
                startBalloonPopStage();
            };
        }
    }

    // STAGE 1: POP HELIUM BALLOONS (5 Sticked Balloon Spots Reveal Game)
    function startBalloonPopStage() {
        showScreen(screenBalloons);

        const grid = document.getElementById('balloonsGrid');
        if (!grid) return;
        grid.innerHTML = '';

        let poppedCount = 0;
        const totalBalloons = 5;
        const popCounter = document.getElementById('popCounter');

        if (popCounter) {
            popCounter.innerText = `${poppedCount} / ${totalBalloons} Popped`;
        }

        const revealWords = ["You", "are", "so", "Special", "💕"];
        let balloonColors = ['#ff7675', '#ff9ff3', '#fd79a8', '#ffeaa7', '#a29bfe'];

        // Responsive organic staggered coordinates (wide, balanced, organic wave layout)
        const positions = [
            { left: '15%', top: '40px' },  // Balloon 1 (You)
            { left: '32%', top: '100px' }, // Balloon 2 (are)
            { left: '50%', top: '25px' },  // Balloon 3 (so - EXACT CENTER!)
            { left: '68%', top: '95px' },  // Balloon 4 (Special)
            { left: '85%', top: '45px' }   // Balloon 5 (💕)
        ];

        for (let i = 0; i < totalBalloons; i++) {
            const spot = document.createElement('div');
            spot.className = 'balloon-spot';
            spot.setAttribute('data-index', i);

            // Set inline styles for absolute positions
            spot.style.left = positions[i].left;
            spot.style.top = positions[i].top;

            spot.innerHTML = `
                <div class="balloon-wrapper">
                    <div class="balloon-body" style="background-color: ${balloonColors[i]}; color: ${balloonColors[i]};">
                        <div class="balloon-highlight"></div>
                        <div class="balloon-sticker">🖐️</div>
                        <div class="balloon-knot"></div>
                    </div>
                    <div class="balloon-string"></div>
                </div>
                <div class="spot-word">${revealWords[i]}</div>
            `;

            spot.addEventListener('click', () => {
                if (spot.classList.contains('popped')) return;
                spot.classList.add('popped');

                if (window.soundManager) {
                    window.soundManager.playPop();
                }

                // Get bounds to spawn custom canvas sparkles
                const rect = spot.getBoundingClientRect();
                createBurst(rect.left + rect.width / 2, rect.top + rect.height / 3, balloonColors[i]);

                poppedCount++;
                if (popCounter) {
                    popCounter.innerText = `${poppedCount} / ${totalBalloons} Popped`;
                }

                if (poppedCount >= totalBalloons) {
                    if (window.soundManager) {
                        setTimeout(() => {
                            window.soundManager.playFanfare();
                        }, 500);
                    }
                    setTimeout(startCandlesStage, 2200);
                }
            });

            grid.appendChild(spot);
        }
    }

    // STAGE 2: BLOW OUT DIGITAL CANDLES
    function startCandlesStage() {
        showScreen(screenCandles);

        const targetCakeIcon = document.getElementById('targetCakeIcon');
        if (targetCakeIcon) {
            targetCakeIcon.innerHTML = getCakeSvg(cardState.cake);
        }

        const candles = document.querySelectorAll('.candle-unit');
        let blownCount = 0;

        candles.forEach(c => {
            c.classList.remove('blown');
            c.onclick = () => {
                blowCandle(c);
            };
        });

        function blowCandle(c) {
            if (c.classList.contains('blown')) return;
            c.classList.add('blown');

            if (window.soundManager) {
                window.soundManager.playWhoosh();
            }

            const rect = c.getBoundingClientRect();
            spawnSmoke(rect.left + rect.width / 2, rect.top);

            blownCount++;
            if (blownCount >= candles.length) {
                setTimeout(startCakeSliceStage, 1200);
            }
        }

        // Blow microphone sensor mapping
        setupMicrophoneSensor(blowCandlesProgrammatically);

        function blowCandlesProgrammatically() {
            candles.forEach((c, idx) => {
                setTimeout(() => {
                    blowCandle(c);
                }, idx * 200);
            });
        }
    }

    function setupMicrophoneSensor(callback) {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;

        navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
            if (!screenCandles.classList.contains('active')) {
                stream.getTracks().forEach(track => track.stop());
                return;
            }

            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const analyser = audioContext.createAnalyser();
            const microphone = audioContext.createMediaStreamSource(stream);

            analyser.fftSize = 256;
            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            microphone.connect(analyser);

            const sensorIndicator = document.getElementById('sensorIndicator');
            if (sensorIndicator) sensorIndicator.style.background = '#00b894';

            // Settle microphone initial connection click sound to avoid auto-triggering on load
            // We use a robust two-stage arming:
            // 1. Wait until initial physical mic transient noise settles below quiet threshold (average < 15) for a few consecutive frames
            // 2. Safe safety timer fallback at 1800ms just in case the ambient environment is noisy
            let micReady = false;
            let quietFrames = 0;

            const safetyArmTimer = setTimeout(() => {
                if (!micReady) {
                    console.log("Mic sensor armed via fallback safety timer");
                    micReady = true;
                }
            }, 1800);

            function checkBlow() {
                if (!screenCandles.classList.contains('active')) {
                    stream.getTracks().forEach(track => track.stop());
                    audioContext.close();
                    clearTimeout(safetyArmTimer);
                    return;
                }

                analyser.getByteFrequencyData(dataArray);
                let sum = 0;
                for (let i = 8; i < 40; i++) {
                    sum += dataArray[i];
                }
                const average = sum / 32;

                // Arming sequence: wait for microphone audio level to stabilize below transient spike
                if (!micReady) {
                    if (average < 15) {
                        quietFrames++;
                        if (quietFrames > 12) { // ~250ms of clean quiet signal
                            console.log("Mic sensor armed after signals settled to a quiet state");
                            micReady = true;
                            clearTimeout(safetyArmTimer);
                        }
                    } else {
                        quietFrames = 0; // reset if transient physical noise is still popping
                    }
                    requestAnimationFrame(checkBlow);
                    return;
                }

                // Visual flame disturbance feedback based on mic blow volume level
                const flames = document.querySelectorAll('.flame');
                if (average > 12) {
                    flames.forEach(f => {
                        const shiftX = (Math.random() * 8 - 4) * (average / 25);
                        const scale = Math.max(0.4, 1.2 - (average / 70));
                        f.style.transform = `translateX(-50%) translate(${shiftX}px) scale(${scale})`;
                        f.style.opacity = `${Math.max(0.3, 1 - average / 60)}`;
                    });
                } else {
                    flames.forEach(f => {
                        f.style.transform = '';
                        f.style.opacity = '';
                    });
                }

                // Blew detection trigger: highly sensitive threshold of 35 for immediate response
                if (average > 35) {
                    flames.forEach(f => {
                        f.style.transform = '';
                        f.style.opacity = '';
                    });
                    callback();
                    stream.getTracks().forEach(track => track.stop());
                    audioContext.close();
                    return;
                }

                requestAnimationFrame(checkBlow);
            }

            checkBlow();
        }).catch(err => {
            console.log("Mic sensor disabled or denied: tapping candles active", err);
        });
    }

    function spawnSmoke(x, y) {
        const particleCount = 15; // Increased visual intensity from 5 to 15 particles
        for (let i = 0; i < particleCount; i++) {
            setTimeout(() => {
                const smoke = document.createElement('div');
                smoke.className = 'smoke-particle';

                // Spawn with randomized small offsets for realistic thick cloud plume
                const offsetX = Math.random() * 20 - 10;
                const offsetY = Math.random() * 10 - 5;

                smoke.style.left = `${x + offsetX}px`;
                smoke.style.top = `${y + offsetY}px`;

                body.appendChild(smoke);
                setTimeout(() => smoke.remove(), 1200);
            }, i * 40); // Faster, tighter smoke plume release
        }
    }

    // STAGE 3: CAKE SLICING HORIZONTAL SWIPE
    function startCakeSliceStage() {
        showScreen(screenSlice);

        const cakeSliceIcon = document.getElementById('cakeSliceIcon');
        const cakeSliceIconCopy = document.getElementById('cakeSliceIconCopy');
        if (cakeSliceIcon) {
            cakeSliceIcon.innerHTML = getCakeSvg(cardState.cake);
        }
        if (cakeSliceIconCopy) {
            cakeSliceIconCopy.innerHTML = getCakeSvg(cardState.cake);
            cakeSliceIconCopy.style.opacity = '1';
        }

        const sliceGuide = document.getElementById('sliceGuide');
        let isDrawing = false;
        let startX = 0;

        if (sliceGuide) {
            sliceGuide.addEventListener('mousedown', dragStart);
            sliceGuide.addEventListener('touchstart', dragStart, { passive: true });

            sliceGuide.addEventListener('mouseup', dragEnd);
            sliceGuide.addEventListener('touchend', dragEnd);
        }

        function dragStart(e) {
            isDrawing = true;
            startX = e.clientX || (e.touches && e.touches[0].clientX);
        }

        function dragEnd(e) {
            if (!isDrawing) return;
            isDrawing = false;
            const endX = e.clientX || (e.changedTouches && e.changedTouches[0].clientX);

            const distance = Math.abs(endX - startX);
            if (distance > 70) {
                if (window.soundManager) {
                    window.soundManager.playFanfare();
                }

                // Celebration bursts
                for (let k = 0; k < 4; k++) {
                    setTimeout(() => {
                        createConfettiBurst(window.innerWidth / 2, window.innerHeight / 2);
                    }, k * 200);
                }

                // Slice displacement
                const sliceLeft = document.getElementById('cakeSliceLeft');
                const sliceRight = document.getElementById('cakeSliceRight');
                if (sliceLeft && sliceRight) {
                    sliceLeft.style.transform = 'translateX(-35px) rotate(-6deg)';
                    sliceRight.style.transform = 'translateX(35px) rotate(6deg)';
                }

                setTimeout(startWishStage, 1400);
            }
        }
    }

    // NEW STAGES: Wish screen, Bouquet screen, Envelope screen

    function startWishStage() {
        showScreen(screenWish);
        setTimeout(() => {
            startBouquetStage();
        }, 2000);
    }

    function startBouquetStage() {
        showScreen(screenBouquet);
        const btnCont = document.getElementById('btnContinue');
        if (btnCont) {
            btnCont.onclick = () => {
                startEnvelopeStage();
            };
        }
    }

    function startEnvelopeStage() {
        showScreen(screenEnvelope);
        const envBox = document.getElementById('envelopeBox');
        if (envBox) {
            envBox.onclick = () => {
                if (envBox.classList.contains('open')) return;

                if (window.soundManager) {
                    window.soundManager.playFanfare();
                }

                envBox.classList.add('open');
                setTimeout(() => {
                    revealLetterStage();
                }, 1100);
            };
        }
    }

    // STAGE 4: Herzliche Letter Unveiling with Typewriter effect
    function revealLetterStage() {
        showScreen(screenLetter);

        // Loop sparks on screen
        startSparklesLoop();

        const letterTextEl = document.getElementById('letterText');
        if (letterTextEl) {
            letterTextEl.innerHTML = '';

            const textToType = `Dearest Pallavi,

Happy Birthday to the most amazing, beautiful, and wonderful girl in the universe! 💖

Today is all about celebrating you and the sweet, lovable sparkle you bring into my life. Every single moment with you is like a beautiful dream come true.

May your year be filled with endless laughter, magical moments, and all the happiness you truly deserve.

You are my favorite person, today and forever.

Happy Birthday, Pallavi! 💕`;

            let i = 0;
            const speed = 35; // Typing speed per character (ms)

            function typeChar() {
                if (i < textToType.length) {
                    letterTextEl.innerHTML += textToType.charAt(i);
                    i++;

                    const panel = letterTextEl.closest('.letter-panel');
                    if (panel) {
                        panel.scrollTop = panel.scrollHeight;
                    }

                    setTimeout(typeChar, speed);
                } else {
                    const actions = document.getElementById('letterActions');
                    if (actions) {
                        actions.style.opacity = '1';
                    }
                    const btnLetCont = document.getElementById('btnLetterContinue');
                    if (btnLetCont) {
                        btnLetCont.onclick = () => {
                            startGalleryStage();
                        };
                    }
                }
            }

            typeChar();
        }
    }

    // ==========================================================================
    // STAGE 5: 3D PHOTO GALLERY COVERFLOW
    // ==========================================================================
    let activeGalleryIndex = 0;
    const galleryPhotoUrls = [
        "https://lh3.googleusercontent.com/pw/AP1GczMdYWieTgFqjvpy3mP5v16Jk6_aDgO30NzMixwTIZuIJ5-Kb1fSh1xLzoF8s_Z4pBqlKo_wpL2MSsfHkuowkB_kA6140yEXgdr1lq-nB7bEEGRi1GM=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczOe7DFvJmeaN9XHQdeL3-Gekd5R7J72mF9eeW_EFKIllkwtZjRT23uYwTPJ6C42NCH8N1qIoJwfsSgBUJgqGxmNZuMg-NycO1bshCkzH9iG4KxzK8U=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczOOaaDsR2kHFC-sVOtzGStl-ZExJb_NPAkjuIh4sxieTH5nqalEKabZwCWRH_FnvR-Z9zn3Aa9CnYj9R8MII1PKu_60WgyMWhjrztpjkiEP4lSArS0=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczOXEuHA3XERxgH6O5Miy9JXCko3Lm8dg_D0pOgx8gR7rO4sg6G3cYuaUI-pfs4Y6K_ypW1DfjgKVABHnKnt3DUhQfo9BESF3WRaYaC0GnIBb1FF3oI=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczMsS7oRSFavC50DxZJEFqC72Maat_wKrkgxDjRBparnjQBkvAW6GnpF5bhnXrFSqHx_f14xsdQAKRGqu-Yvz-tmrJdy2fa2qZ3DFljNYSJ3SZhGKfw=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczNorI9bqzwUbChjxvHNKAMfaONZSgePNwItGl6LPH6p8YZ3R1Gc-M2sDCRmsHSZ2V2wqBL22HxW0O3oSmobFHD--gBbIbo1xqEjRRnP6oS7jYCyXJE=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczOpL_K_NOElfL6llMNwUt23A3xsdz9YwJwuF54wrQ0grsks44ZhqMZgjbMvICJq-Q0t1bbT0z709e7wecjVukdFHV_dZCGgv67PhVJsPlDTcXXgmxE=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczMvd-WxMrpbvrfU3UP0GT1ikpTZTGRcfQ0hArtMcP79HBU19-kBr30SvJAAgW0QUjPKZB_25kvuLmUFiQKNk6-RFGiuNs3KLCSxIM7H8UYrXYXvkfE=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczMDrxnw2UE0p1Qg7xnJfQUo137M8KEoHwfT_dodV3iwYc812TVx5vlE2sqMzh3H8P1G0yVUMdI-yxJCoLeB3395Zxr8PImcoELYn8kb3V1TccGBeR4=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczNcaqGy-_VK01GOXPEeGB5H-UXBlRMCUErXDeGoKbWI6r3ta1hx76fdc6weUqi8_dZvmw8bhT9QokFNVbIotjzOOd3_SGnw1g_-9ShmIF8dLEolOoA=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczNumz2pzkZxy8BgD9MDZApVERf7vzrz7J5hRvDcQaPo-2e5incHLgqhs5WMpRQAHRcleIWfEIosjdeCQk7KxvFd6cFIbAjZBRe0pSlz_kWQsF7qHmc=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczO35_HCB35MKc-BzON4OslyQit5ekThFcLeAKBYAucSeEH1gN-MH0g2WRWjkid3kIwR_iNfvxwftYSM_WhlfK1s8YlW9uLfCKdJL69aflap-SniVqE=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczOIW-p1k38IwHZIQHzzHRwsbTDCX8OmE4DzzJh58koS39Tx_A5AQCNbhUpwUOUVnMumgNFJ8GpBvNA6dntZeqfV380o2wEb_d0dDpQ9CBcDgOlJ1ts=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczPfhAlWfBjdfm6KkF9fMB-GHzdWoTUFU3qU-41i_3yVBF-QfmBYVdcBiLFmFHoR5YnSyDDm4qzVJnFBKPtsKH7ExuLMlk3hX7r-ccDTMcR-dKOd-os=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczNSVP50f7iNfNZgzmFrhn8hlbV6t8ZxXkEuNcbUzPLMz5bGoPd9MGfseemDjrcX1rBSeV_XlE_moBbuqzUEmWDLw10YbfA0VFfoXkkNq-OfvE-dG-U=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczPkHtgz32EdzuxPTOlBdueAD6WlaZb6he9ea10JirtLRncVICMcO11MJG7ocWrvw8sSK6n48jlr6MYVQU_Vjfvs4Z7LXjlpcio1lkL5GvbEH0HFCSo=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczPVe_aPwzjUzMRMGlgOXq57AORjUCKg-v8MzNQ-TnRK8pfVyfiGoXez48X2lcftD7t2JCdokkm5zGuPsJcLDG4zj9CnxzFJd0Rz0FKOq9fLgLhcxP8=w800",
        "https://lh3.googleusercontent.com/pw/AP1GczNsHR9xcUih8aTDuJA2GvMM0S4EjqDvhTXQYbHcFFqgmPhJ39dGN1FGrLM1YrPqHFdz-E5riipPhGfaWsUjQgOSSAISqo9iVsx-DYVtrdtrT_6a_eI=w800"
    ];

    const galleryCaptions = [
        "Your beautiful smile 💖", "Moments to remember ✨", "Radiant & glowing 🌟",
        "A sweet memory 💕", "Pure happiness 😊", "Shining bright 🌸",
        "Simply stunning 💫", "Lovely vibes 💝", "Joyful moments 🥰",
        "Absolutely beautiful 🎀", "Sweet laugh 🥺", "Forever charming 💎",
        "Grace & elegance 🌷", "Sweet birthday girl 🎉", "Making the world brighter ☀️",
        "Captivating look 🧸", "Love and light 🕯️", "Pallavi's magic 🪄"
    ];

    function startGalleryStage() {
        showScreen(screenGallery);
        initGallery();
    }

    function initGallery() {
        const track = document.getElementById('galleryTrack');
        if (!track) return;
        track.innerHTML = '';

        galleryPhotoUrls.forEach((url, idx) => {
            const card = document.createElement('div');
            card.className = 'gallery-card';
            card.setAttribute('data-index', idx);

            card.innerHTML = `
                <div class="polaroid-frame">
                    <img src="${url}" alt="Pallavi Photo ${idx + 1}" loading="lazy">
                    <div class="polaroid-caption">${galleryCaptions[idx % galleryCaptions.length]}</div>
                </div>
            `;

            card.onclick = () => {
                if (activeGalleryIndex === idx) {
                    openLightbox(url, galleryCaptions[idx % galleryCaptions.length]);
                } else {
                    activeGalleryIndex = idx;
                    renderGallery();
                }
            };

            track.appendChild(card);
        });

        const prevBtn = document.getElementById('galleryPrev');
        const nextBtn = document.getElementById('galleryNext');

        if (prevBtn) {
            prevBtn.onclick = () => {
                activeGalleryIndex = (activeGalleryIndex - 1 + galleryPhotoUrls.length) % galleryPhotoUrls.length;
                renderGallery();
            };
        }

        if (nextBtn) {
            nextBtn.onclick = () => {
                activeGalleryIndex = (activeGalleryIndex + 1) % galleryPhotoUrls.length;
                renderGallery();
            };
        }

        let startX = 0;
        let isSwiping = false;

        track.ontouchstart = (e) => {
            startX = e.touches[0].clientX;
            isSwiping = true;
        };

        track.ontouchend = (e) => {
            if (!isSwiping) return;
            isSwiping = false;
            const endX = e.changedTouches[0].clientX;
            const diff = endX - startX;
            if (diff > 50) {
                activeGalleryIndex = (activeGalleryIndex - 1 + galleryPhotoUrls.length) % galleryPhotoUrls.length;
                renderGallery();
            } else if (diff < -50) {
                activeGalleryIndex = (activeGalleryIndex + 1) % galleryPhotoUrls.length;
                renderGallery();
            }
        };

        window.removeEventListener('resize', renderGallery);
        window.addEventListener('resize', renderGallery);

        renderGallery();
    }

    function renderGallery() {
        const cards = document.querySelectorAll('.gallery-card');
        const counter = document.getElementById('galleryCounter');
        if (counter) {
            counter.innerText = `${activeGalleryIndex + 1} / ${galleryPhotoUrls.length}`;
        }

        const total = cards.length;
        if (total === 0) return;

        cards.forEach((card, index) => {
            const offset = index - activeGalleryIndex;
            let scale = 1;
            let rotateY = 0;
            let translateZ = 0;
            let translateX = 0;
            let opacity = 1;
            let zIndex = 100 - Math.abs(offset);

            if (offset === 0) {
                scale = 1.1;
                rotateY = 0;
                translateZ = 100;
                translateX = 0;
                opacity = 1;
                card.classList.add('active');
            } else {
                card.classList.remove('active');
                const spacing = window.innerWidth < 480 ? 65 : 140;
                translateX = offset * spacing;
                rotateY = offset > 0 ? -40 : 40;
                translateZ = -90;
                scale = 0.82;
                opacity = Math.max(0.15, 1 - Math.abs(offset) * 0.3);
            }

            card.style.transform = `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
            card.style.opacity = opacity;
            card.style.zIndex = zIndex;
        });
    }

    // Lightbox handlers and overlay controller
    function setupLightbox() {
        const overlay = document.getElementById('lightboxOverlay');
        const closeBtn = document.getElementById('lightboxClose');
        if (overlay) {
            overlay.onclick = (e) => {
                const img = document.getElementById('lightboxImg');
                if (e.target !== img) {
                    overlay.classList.remove('active');
                }
            };
        }
        if (closeBtn) {
            closeBtn.onclick = () => {
                if (overlay) overlay.classList.remove('active');
            };
        }
    }

    function openLightbox(url, caption) {
        const overlay = document.getElementById('lightboxOverlay');
        const img = document.getElementById('lightboxImg');
        const cap = document.getElementById('lightboxCaption');
        if (overlay && img) {
            img.src = url;
            if (cap) cap.innerText = caption || '';
            overlay.classList.add('active');
        }
    }

    // ==========================================================================
    // CANVAS CELEBRATORY Confetti Particle system
    // ==========================================================================
    function createBurst(x, y, color) {
        const count = 15;
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 4;
            particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.5,
                size: Math.random() * 5 + 3,
                color: color,
                alpha: 1,
                decay: Math.random() * 0.03 + 0.02
            });
        }
        startAnimation();
    }

    function createConfettiBurst(x, y) {
        const count = 40;
        const colors = ['#e84393', '#ff7675', '#ff9ff3', '#fd79a8', '#ffd32a', '#a29bfe'];
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 5;
            particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 3.5,
                size: Math.random() * 7 + 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                alpha: 1,
                decay: Math.random() * 0.02 + 0.015
            });
        }
        startAnimation();
    }

    function startAnimation() {
        if (!animationId) {
            loop();
        }
    }

    function loop() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let alive = false;
        particles.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.16; // gravity
            p.vx *= 0.98; // friction
            p.alpha -= p.decay;

            if (p.alpha > 0) {
                alive = true;
                ctx.save();
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        });

        particles = particles.filter(p => p.alpha > 0);

        if (alive) {
            animationId = requestAnimationFrame(loop);
        } else {
            animationId = null;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    function startSparklesLoop() {
        setInterval(() => {
            if (screenLetter.classList.contains('active') && Math.random() > 0.45) {
                const x = Math.random() * window.innerWidth;
                const y = Math.random() * window.innerHeight;
                createBurst(x, y, '#e84393');
            }
        }, 1300);
    }

    // Custom vector Cake builder (premium dark chocolate fudge theme)
    function getCakeSvg(type) {
        return `
        <svg viewBox="0 0 100 100" class="interactive-cake">
            <!-- Table top shadow -->
            <ellipse cx="50" cy="85" rx="42" ry="8" fill="#fff" opacity="0.4" />
            
            <!-- Chocolate Cake Body (Lower layers) -->
            <path d="M15,55 L15,80 C15,83 25,85 50,85 C75,85 85,83 85,80 L85,55 Z" fill="#5d4037" />
            
            <!-- Cream filling layer -->
            <path d="M15,66 C25,71 75,71 85,66" fill="none" stroke="#ffffff" stroke-width="2.5" />
            
            <!-- Chocolate Fudge Top Layer -->
            <path d="M15,55 L15,45 C15,40 25,38 50,38 C75,38 85,40 85,45 L85,55 C75,60 25,60 15,55 Z" fill="#3e2723" />
            
            <!-- Beautiful dripping chocolate fudge glaze -->
            <path d="M15,50 C18,55 22,55 25,50 C28,55 32,55 35,50 C38,55 42,55 45,50 C48,55 52,55 55,50 C58,55 62,55 65,50 C68,55 72,55 75,50 C78,55 82,55 85,50" fill="none" stroke="#27120f" stroke-width="3" />
            
            <!-- Chocolate curls/sprinkles on top -->
            <path d="M30,44 Q31,41 33,43 Z" fill="#ffd32a" />
            <path d="M45,46 Q46,43 48,45 Z" fill="#fd79a8" />
            <path d="M55,42 Q56,39 58,41 Z" fill="#ffffff" />
            <path d="M70,45 Q71,42 73,44 Z" fill="#ffd32a" />
            <circle cx="36" cy="41" r="1.2" fill="#fff" />
            <circle cx="50" cy="43" r="1.2" fill="#fd79a8" />
            <circle cx="63" cy="40" r="1.2" fill="#ffd32a" />
        </svg>`;
    }
});
