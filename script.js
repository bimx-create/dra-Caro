document.addEventListener("DOMContentLoaded", () => {
    /* ====== 1. CHATBOT INTERACTION (Protegido contra errores) ====== */
    try {
        const chatbotTrigger = document.getElementById('chatbot-trigger');
        const chatbotWindow = document.getElementById('chatbot-window');
        const closeChatBtn = document.getElementById('close-chat');
        const chatBody = document.querySelector('.chat-body');
        const quickBtns = document.querySelectorAll('.quick-btn');
        const sendBtn = document.querySelector('.send-btn');
        const chatInput = document.querySelector('.input-group input');

        // Toggle functions
        chatbotTrigger.addEventListener('click', () => {
            chatbotWindow.classList.add('active');
            chatbotTrigger.style.transform = 'scale(0) translateY(50px)';
        });

        closeChatBtn.addEventListener('click', () => {
            chatbotWindow.classList.remove('active');
            chatbotTrigger.style.transform = 'scale(1) translateY(0)';
        });

        // Messages functions
        function appendUserMessage(text) {
            const userMsg = document.createElement('div');
            userMsg.style.cssText = `
                background: rgba(255, 255, 255, 0.1);
                padding: 1rem; border-radius: 12px 12px 0 12px;
                font-size: 0.95rem; color: #fff; border: 1px solid rgba(255,255,255,0.2);
                margin-bottom: 1.5rem; margin-left: auto; max-width: 85%;
            `;
            userMsg.innerText = text;
            chatBody.insertBefore(userMsg, document.querySelector('.quick-options'));
            chatBody.scrollTop = chatBody.scrollHeight;
        }

        function appendBotMessage(html) {
            setTimeout(() => {
                const botMsg = document.createElement('div');
                botMsg.className = 'message bot';
                botMsg.innerHTML = html;
                chatBody.insertBefore(botMsg, document.querySelector('.quick-options'));
                chatBody.scrollTop = chatBody.scrollHeight;
            }, 800);
        }

        quickBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const text = this.innerText;
                appendUserMessage(text);
                
                if(text.includes("artículos")) {
                    appendBotMessage('<p>El directorio académico se encuentra publicado en el <a href="#publicaciones" style="color:var(--c-accent-gold); text-decoration:underline;">Módulo de Publicaciones</a>.</p>');
                } else if(text.includes("cita")) {
                    appendBotMessage('<p>Para gestionar consulta clínica en el área de oncología molecular, envíe un correo a <strong>dra@carolinavaisman.com</strong> o use el botón superior.</p>');
                } else {
                    appendBotMessage('<p>Estoy a su disposición. Indique su duda médica, científica o estratégica.</p>');
                }
            });
        });

        const sendMessage = () => {
            const text = chatInput.value.trim();
            if(text) {
                appendUserMessage(text);
                chatInput.value = '';
                appendBotMessage('<p>Hemos recibido su mensaje. Nos ponderemos en contacto con usted prontamente. En caso de urgencia, acuda a urgencias médicas.</p>');
            }
        };

        if(sendBtn) sendBtn.addEventListener('click', sendMessage);
        if(chatInput) chatInput.addEventListener('keypress', (e) => {
            if(e.key === 'Enter') sendMessage();
        });

    } catch (err) {
        console.error("Error en Chatbot logic:", err);
    }


    /* ====== 2. TEXT SPLITTING UTILS ====== */
    try {
        const splitTexts = document.querySelectorAll('.split-text');
        splitTexts.forEach(text => {
            const words = text.innerText.split(' ');
            text.innerHTML = '';
            words.forEach((word, idx) => {
                const wordSpan = document.createElement('span');
                wordSpan.className = 'split-word';
                wordSpan.style.display = 'inline-block';
                wordSpan.style.whiteSpace = 'nowrap';
                
                const chars = word.split('');
                chars.forEach(char => {
                    const charSpan = document.createElement('span');
                    charSpan.className = 'split-char';
                    charSpan.innerText = char;
                    charSpan.style.display = 'inline-block';
                    wordSpan.appendChild(charSpan);
                });
                
                text.appendChild(wordSpan);
                if (idx < words.length - 1) {
                    text.appendChild(document.createTextNode(' '));
                }
            });
        });
    } catch(e) {
        console.error("Error in split-text", e);
    }


    /* ====== 3. SMOOTH SCROLL (LENIS) & GSAP ====== */
    try {
        if(typeof Lenis !== 'undefined') {
            const lenis = new Lenis({
                duration: 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
            });

            function raf(time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            }
            requestAnimationFrame(raf);

            // Smooth anchor links with Lenis
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function (e) {
                    e.preventDefault();
                    const target = this.getAttribute('href');
                    if(target && target !== '#') {
                        lenis.scrollTo(target, { offset: -80 });
                    }
                });
            });

            if(typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
                gsap.registerPlugin(ScrollTrigger);
                lenis.on('scroll', ScrollTrigger.update);
                gsap.ticker.add((time) => {
                    lenis.raf(time * 1000);
                });
                gsap.ticker.lagSmoothing(0, 0);

                // Initialize Animations
                initGSAPAnimations();
            } else {
                console.warn("GSAP is not loaded. Fallback to static layout.");
                document.querySelectorAll('.split-char, .reveal-text').forEach(el => {
                    el.style.opacity = 1;
                    el.style.transform = 'none';
                });
            }
        }
    } catch (err) {
        console.error("Error en Lenis/GSAP:", err);
    }

    /* ====== 4. GSAP ANIMATIONS ====== */
    function initGSAPAnimations() {
        // Header
        ScrollTrigger.create({
            start: 'top -50',
            end: 99999,
            toggleClass: {className: 'scrolled', targets: '.main-header'}
        });

        // Hero Entrance
        const heroTl = gsap.timeline();
        heroTl.from(".reveal-text", {
            y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', delay: 0.2
        })
        .from("#hero-title .split-char", {
            y: "100%", duration: 1.2, stagger: 0.02, ease: 'power4.out'
        }, "-=0.8");

        // Parallax simple
        gsap.to('.hero-bg-parallax', {
            yPercent: 20,
            ease: "none",
            scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
        });

        // Horizontal Pinned Scroll
        const expertiseSection = document.querySelector('.expertise-horizontal');
        const expertiseSlider = document.querySelector('.expertise-slider');
        
        // Only run Horizontal Pinned Scroll if we have enough screen real estate (desktop)
        if(expertiseSection && expertiseSlider && window.innerWidth > 992) {
            let getScrollAmount = () => -(expertiseSlider.scrollWidth - window.innerWidth + 100);
            
            const tween = gsap.to(expertiseSlider, {
                x: getScrollAmount,
                ease: "none"
            });

            ScrollTrigger.create({
                trigger: '.expertise-sticky-wrapper',
                start: "center center",
                end: () => `+=${expertiseSlider.scrollWidth}`,
                pin: true,
                animation: tween,
                scrub: 1,
                invalidateOnRefresh: true
            });
        }
    }

    /* ====== 5. MAGNETIC BUTTONS ====== */
    try {
        const magnetics = document.querySelectorAll('.btn-magnetic');
        if(typeof gsap !== 'undefined') {
            magnetics.forEach(btn => {
                btn.addEventListener('mousemove', (e) => {
                    const rect = btn.getBoundingClientRect();
                    const x = e.clientX - rect.left - rect.width / 2;
                    const y = e.clientY - rect.top - rect.height / 2;
                    gsap.to(btn, { x: x * 0.3, y: y * 0.3, duration: 0.4, ease: 'power2.out' });
                });
                btn.addEventListener('mouseleave', () => {
                    gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.3)' });
                });
            });
        }
    } catch(e) {}
});
