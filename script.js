document.addEventListener('DOMContentLoaded', () => {
    // 1. Preloader logic & Visual splash screen transition
    const preloader = document.getElementById('preloader');
    
    window.addEventListener('load', () => {
        setTimeout(() => {
            if (preloader) {
                const loaderContainer = preloader.querySelector('.loader-container');
                
                // Determine if we should show the splash visual (only index.html on first session visit)
                const isHomepage = window.location.pathname === '/' || 
                                   window.location.pathname.endsWith('/') || 
                                   window.location.pathname.endsWith('/index.html') || 
                                   window.location.pathname.endsWith('/index');
                const splashShown = sessionStorage.getItem('splash_shown');
                const shouldShowVisual = isHomepage && !splashShown;

                if (loaderContainer) {
                    loaderContainer.style.transition = 'opacity 0.5s ease';
                    loaderContainer.style.opacity = '0';
                    setTimeout(() => {
                        loaderContainer.style.display = 'none';
                        
                        if (shouldShowVisual) {
                            // Mark as shown in this session
                            sessionStorage.setItem('splash_shown', 'true');

                            // Create visual elements
                            const visualDiv = document.createElement('div');
                            visualDiv.className = 'preloader-visual';
                            
                            // Detect path depth to correct the visual image path if on subpages
                            const isSubDir = window.location.pathname.includes('/member/') || window.location.pathname.includes('/admin/');
                            const prefix = isSubDir ? '../' : '';
                            
                            visualDiv.innerHTML = `
                                <img src="${prefix}gonul-koprusu-engelli-memur-ve-isci-dernegi.jpeg" alt="Gönül Köprüsü Görseli">
                                <button class="skip-btn">Siteye Giriş Yap <i class="fa-solid fa-arrow-right"></i></button>
                            `;
                            preloader.appendChild(visualDiv);
                            
                            // Trigger reflow/animation
                            setTimeout(() => {
                                visualDiv.classList.add('active');
                            }, 50);

                            // Setup helper to close the intro screen
                            const closeIntro = () => {
                                document.removeEventListener('keydown', handleEscKey);
                                preloader.style.opacity = '0';
                                preloader.style.visibility = 'hidden';
                                setTimeout(() => {
                                    preloader.style.display = 'none';
                                }, 500);
                            };

                            const handleEscKey = (e) => {
                                if (e.key === 'Escape') {
                                    clearTimeout(autoCloseTimeout);
                                    closeIntro();
                                }
                            };

                            document.addEventListener('keydown', handleEscKey);

                            // Auto close after 3.5 seconds
                            const autoCloseTimeout = setTimeout(closeIntro, 3500);

                            // Manual close on click
                            const skipBtn = visualDiv.querySelector('.skip-btn');
                            if (skipBtn) {
                                skipBtn.addEventListener('click', () => {
                                    clearTimeout(autoCloseTimeout);
                                    closeIntro();
                                });
                            }
                        } else {
                            // Close preloader immediately if not showing visual
                            preloader.style.opacity = '0';
                            preloader.style.visibility = 'hidden';
                            setTimeout(() => {
                                preloader.style.display = 'none';
                            }, 500);
                        }
                    }, 500);
                } else {
                    preloader.style.opacity = '0';
                    preloader.style.visibility = 'hidden';
                }
            }
        }, 500); // Wait half a second for dramatic effect
    });

    const readActiveSession = () => {
        if (typeof getCurrentUser === 'function') {
            return getCurrentUser();
        }
        try {
            const raw = localStorage.getItem("dernek_session") || (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("dernek_session") : null);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    };

    const performLogout = (prefix) => {
        if (typeof clearCurrentUserSession === 'function') {
            clearCurrentUserSession();
        } else {
            try { localStorage.removeItem("dernek_session"); } catch (_) {}
            try { sessionStorage.removeItem("dernek_session"); } catch (_) {}
        }
        window.location.href = `${prefix}index.html`;
    };

    // 2. Sticky Header & Top Bar Logic
    const header = document.getElementById('header');
    const updateHeaderSessionButtons = () => {
        if (!header) return;
        const session = readActiveSession();
        const isSubDir = window.location.pathname.includes('/member/') || window.location.pathname.includes('/admin/');
        const prefix = isSubDir ? '../' : '';

        const headerActions = header.querySelector('.header-actions');
        if (headerActions) {
            const existingMenuBtn = headerActions.querySelector('.mobile-menu-btn');
            const menuIconClass = (existingMenuBtn && existingMenuBtn.querySelector('i')) ? existingMenuBtn.querySelector('i').className : 'fa-solid fa-bars';
            if (session && session.email) {
                const isAdmin = String(session.role || '').toLowerCase() === 'admin';
                const dashboardUrl = isAdmin ? `${prefix}admin/dashboard.html` : `${prefix}member/dashboard.html`;
                const panelText = isAdmin ? 'Yönetim Paneli' : 'Üye Paneli';
                headerActions.innerHTML = `
                    <a href="${prefix}bagis-yap.html" class="btn btn-secondary"><i class="fa-solid fa-heart"></i> Bağış Yap</a>
                    <a href="${dashboardUrl}" class="btn btn-primary"><i class="fa-solid fa-gauge"></i> ${panelText}</a>
                    <button class="btn btn-danger btn-logout-trigger" style="padding: 10px; margin-left: 8px; border-radius: 50%; width: 44px; height: 44px; display: inline-flex; align-items: center; justify-content: center; background-color: #ef4444; color: white; border: none; cursor: pointer;" title="Çıkış Yap"><i class="fa-solid fa-arrow-right-from-bracket"></i></button>
                    <button class="mobile-menu-btn"><i class="${menuIconClass}"></i></button>
                `;
            } else {
                headerActions.innerHTML = `
                    <a href="${prefix}bagis-yap.html" class="btn btn-secondary"><i class="fa-solid fa-heart"></i> Bağış Yap</a>
                    <a href="${prefix}login.html" class="btn btn-secondary" style="margin-right: 8px;"><i class="fa-solid fa-arrow-right-to-bracket"></i> Giriş Yap</a>
                    <a href="${prefix}uyelik.html" class="btn btn-primary">Üye Ol</a>
                    <button class="mobile-menu-btn"><i class="${menuIconClass}"></i></button>
                `;
            }
        }

        const navMenuEl = document.querySelector('.nav-menu');
        if (navMenuEl) {
            let mobileActions = navMenuEl.querySelector('.mobile-nav-actions');
            if (!mobileActions) {
                mobileActions = document.createElement('div');
                mobileActions.className = 'mobile-nav-actions';
                navMenuEl.appendChild(mobileActions);
            }
            if (session && session.email) {
                const isAdmin = String(session.role || '').toLowerCase() === 'admin';
                const dashboardUrl = isAdmin ? `${prefix}admin/dashboard.html` : `${prefix}member/dashboard.html`;
                const panelText = isAdmin ? 'Yönetim Paneli' : 'Üye Paneli';
                mobileActions.innerHTML = `
                    <a href="${prefix}bagis-yap.html" class="btn btn-secondary"><i class="fa-solid fa-heart"></i> Bağış Yap</a>
                    <a href="${dashboardUrl}" class="btn btn-primary"><i class="fa-solid fa-gauge"></i> ${panelText}</a>
                    <a href="#" class="btn btn-danger btn-logout-trigger-mobile" style="background-color: #ef4444; color: white;"><i class="fa-solid fa-arrow-right-from-bracket"></i> Çıkış Yap</a>
                `;
            } else {
                mobileActions.innerHTML = `
                    <a href="${prefix}bagis-yap.html" class="btn btn-secondary"><i class="fa-solid fa-heart"></i> Bağış Yap</a>
                    <a href="${prefix}login.html" class="btn btn-secondary"><i class="fa-solid fa-arrow-right-to-bracket"></i> Giriş Yap</a>
                    <a href="${prefix}uyelik.html" class="btn btn-primary">Üye Ol</a>
                `;
            }
        }

        document.querySelectorAll('.btn-logout-trigger, .btn-logout-trigger-mobile').forEach(btn => {
            btn.onclick = (e) => {
                e.preventDefault();
                performLogout(prefix);
            };
        });

        const newMobileMenuBtn = document.querySelector('.mobile-menu-btn');
        if (newMobileMenuBtn && navMenuEl) {
            newMobileMenuBtn.onclick = () => {
                navMenuEl.classList.toggle('active');
                const icon = newMobileMenuBtn.querySelector('i');
                if (icon) {
                    if (navMenuEl.classList.contains('active')) {
                        icon.classList.remove('fa-bars');
                        icon.classList.add('fa-xmark');
                    } else {
                        icon.classList.remove('fa-xmark');
                        icon.classList.add('fa-bars');
                    }
                }
            };
        }
    };

    if (header) {
        updateHeaderSessionButtons();

        // Create and prepend top bar
        const topBar = document.createElement('div');
        topBar.className = 'header-top-bar';
        topBar.innerHTML = `
            <div class="container top-bar-container">
                <div class="top-bar-left">
                    <span><i class="fa-solid fa-phone"></i> 0 312 311 13 05</span>
                    <span><i class="fa-solid fa-envelope"></i> info@dernek.org.tr</span>
                    <span><i class="fa-solid fa-location-dot"></i> Etimesgut / Ankara</span>
                </div>
                <div class="top-bar-right">
                    <div class="accessibility-options">
                        <button id="dark-mode-toggle" title="Gece Modu" aria-label="Gece Modu"><i class="fa-solid fa-moon"></i> Gece Modu</button>
                        <button id="text-increase" title="Yazı Boyutunu Artır" aria-label="Yazı Boyutunu Artır"><i class="fa-solid fa-plus"></i> A</button>
                        <button id="text-decrease" title="Yazı Boyutunu Azalt" aria-label="Yazı Boyutunu Azalt"><i class="fa-solid fa-minus"></i> A</button>
                    </div>
                    <div class="top-bar-socials">
                        <a href="https://www.facebook.com/profile.php?id=61580571335657" target="_blank" title="Facebook" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
                        <a href="https://x.com/GnlKprsu" target="_blank" title="X (Twitter)" aria-label="Twitter"><i class="fa-brands fa-x-twitter"></i></a>
                        <a href="https://www.instagram.com/koprusu.gonul/" target="_blank" title="Instagram" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
                        <a href="#" target="_blank" title="YouTube" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
                    </div>
                </div>
            </div>
        `;
        header.insertBefore(topBar, header.firstChild);

        // Dark Mode Logic
        const darkModeToggle = document.getElementById('dark-mode-toggle');
        if (darkModeToggle) {
            darkModeToggle.addEventListener('click', () => {
                document.body.classList.toggle('dark-mode');
                const isDarkMode = document.body.classList.contains('dark-mode');
                localStorage.setItem('dark-mode', isDarkMode);
                
                // Update icon dynamically
                const icon = darkModeToggle.querySelector('i');
                if (isDarkMode) {
                    icon.className = 'fa-solid fa-sun';
                } else {
                    icon.className = 'fa-solid fa-moon';
                }
            });
            // Keep preference
            const savedDarkMode = localStorage.getItem('dark-mode');
            if (savedDarkMode === 'true') {
                document.body.classList.add('dark-mode');
                const icon = darkModeToggle.querySelector('i');
                if (icon) icon.className = 'fa-solid fa-sun';
            }
        }

        let fontSizeOffset = 0;
        const increaseBtn = document.getElementById('text-increase');
        const decreaseBtn = document.getElementById('text-decrease');
        if (increaseBtn && decreaseBtn) {
            increaseBtn.addEventListener('click', () => {
                if (fontSizeOffset < 4) {
                    fontSizeOffset += 2;
                    document.documentElement.style.fontSize = `calc(100% + ${fontSizeOffset}px)`;
                }
            });
            decreaseBtn.addEventListener('click', () => {
                if (fontSizeOffset > -2) {
                    fontSizeOffset -= 2;
                    document.documentElement.style.fontSize = `calc(100% + ${fontSizeOffset}px)`;
                }
            });
        }
    }

    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    // Check initial scroll position
    handleScroll();
    
    // Listen for scroll events
    window.addEventListener('scroll', handleScroll);

    // 3. Mobile Menu Toggle (delegated via updateHeaderSessionButtons)

    // 3.5. Dropdown Toggle Logic for Mobile
    const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
    dropdownToggles.forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            if (window.innerWidth < 992) {
                e.preventDefault();
                const parent = toggle.parentElement;
                parent.classList.toggle('active');
            }
        });
    });

    // 4. Accordion Logic for Mevzuat page
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    
    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            
            // Toggle current item
            item.classList.toggle('active');
            
            // Close other items
            const siblingItems = item.parentElement.querySelectorAll('.accordion-item');
            siblingItems.forEach(sibling => {
                if (sibling !== item) {
                    sibling.classList.remove('active');
                }
            });
        });
    });

    // 5. Hero Slideshow Logic
    const slides = document.querySelectorAll('.hero-slideshow .slide');
    if (slides.length > 0) {
        let currentSlide = 0;
        setInterval(() => {
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + 1) % slides.length;
            slides[currentSlide].classList.add('active');
        }, 5500); // Switch every 5.5 seconds
    }

    // 6. Scroll Progress Bar
    const progressBar = document.createElement('div');
    progressBar.id = 'scroll-progress-bar';
    document.body.insertBefore(progressBar, document.body.firstChild);

    const updateProgressBar = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        progressBar.style.width = progress + '%';
    };

    window.addEventListener('scroll', updateProgressBar, { passive: true });
    updateProgressBar();

    // 7. Floating Contact Widget Injection
    const contactContainer = document.createElement('div');
    contactContainer.className = 'floating-contact-container';
    contactContainer.innerHTML = `
        <a href="https://wa.me/905356657148" target="_blank" rel="noopener" class="floating-btn floating-whatsapp" data-tooltip="WhatsApp ile Ulaşın" aria-label="WhatsApp">
            <i class="fa-brands fa-whatsapp"></i>
        </a>
        <a href="tel:+903123111305" class="floating-btn floating-phone" data-tooltip="Bizi Arayın" aria-label="Telefon">
            <i class="fa-solid fa-phone"></i>
        </a>
    `;
    document.body.appendChild(contactContainer);
    // 8. Stats Counter Animation
    const stats = document.querySelectorAll('.stat-number');
    
    // Update Kayıtlı Üye count dynamically based on registered members in localStorage
    const memberStat = Array.from(stats).find(el => el.nextElementSibling && el.nextElementSibling.textContent.includes('Kayıtlı Üye'));
    if (memberStat) {
        const members = JSON.parse(localStorage.getItem('members') || '[]');
        // We use base 1000 + number of registered members
        memberStat.setAttribute('data-target', 1000 + members.length);
    }
    
    const formatNumber = (num) => {
        if (num >= 10000) {
            return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "+";
        }
        return num + "+";
    };

    const animateCount = (el) => {
        const target = parseInt(el.getAttribute('data-target'), 10);
        const duration = 2000; // 2 seconds
        const startTime = performance.now();

        const updateCount = (currentTime) => {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            
            // Easing function: easeOutQuad
            const easeProgress = progress * (2 - progress);
            const currentVal = Math.floor(easeProgress * target);

            el.textContent = formatNumber(currentVal);

            if (progress < 1) {
                requestAnimationFrame(updateCount);
            } else {
                el.textContent = formatNumber(target);
            }
        };

        requestAnimationFrame(updateCount);
    };

    if (stats.length > 0) {
        const statsObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCount(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1
        });

        stats.forEach(stat => {
            statsObserver.observe(stat);
        });
    }

    // 9. Append Dernek Sicili to Footer
    const footerBottomP = document.querySelector('.footer-bottom p');
    if (footerBottomP) {
        // Prevent duplicate append just in case
        if (!footerBottomP.textContent.includes('06-157-157')) {
            footerBottomP.innerHTML += ' <span style="opacity: 0.8; margin-left: 8px;">| Dernek Sicili: 06-157-157</span>';
        }
    }

    // 10. Hero Background Videos Cross-Fade Loop
    const video1 = document.getElementById('hero-video-1');
    const video2 = document.getElementById('hero-video-2');

    if (video1 && video2) {
        let v1Triggered = false;
        let v2Triggered = false;

        const playVideo2 = () => {
            video2.style.opacity = '1';
            video2.play().catch(e => console.log('Video 2 play failed:', e));
            video1.style.opacity = '0';
            setTimeout(() => {
                if (v1Triggered) {
                    video1.pause();
                    video1.currentTime = 0;
                }
            }, 1500);
        };

        const playVideo1 = () => {
            video1.style.opacity = '1';
            video1.play().catch(e => console.log('Video 1 play failed:', e));
            video2.style.opacity = '0';
            setTimeout(() => {
                if (v2Triggered) {
                    video2.pause();
                    video2.currentTime = 0;
                }
            }, 1500);
        };

        video1.addEventListener('timeupdate', () => {
            if (video1.duration && !v1Triggered) {
                // Cross-fade 1.5 seconds before end
                if (video1.duration - video1.currentTime <= 1.5) {
                    v1Triggered = true;
                    v2Triggered = false;
                    playVideo2();
                }
            }
        });

        video2.addEventListener('timeupdate', () => {
            if (video2.duration && !v2Triggered) {
                // Cross-fade 1.5 seconds before end
                if (video2.duration - video2.currentTime <= 1.5) {
                    v2Triggered = true;
                    v1Triggered = false;
                    playVideo1();
                }
            }
        });

        video1.addEventListener('ended', () => {
            if (!v1Triggered) {
                v1Triggered = true;
                v2Triggered = false;
                playVideo2();
            }
        });

        video2.addEventListener('ended', () => {
            if (!v2Triggered) {
                v2Triggered = true;
                v1Triggered = false;
                playVideo1();
            }
        });
    }

    // 11. Dynamic News Page Comment System
    const escapeCommentHtml = (str) => String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    window.initCommentsSystem = (pageId, extraTargetIds = []) => {
        const newsDetailContent = document.querySelector('.news-detail-content');
        if (!newsDetailContent || !pageId) return;

        const targetIdSet = new Set([pageId, ...(Array.isArray(extraTargetIds) ? extraTargetIds : [])].filter(Boolean));
        const currentUser = readActiveSession();
        const currentUserEmail = currentUser && currentUser.email ? String(currentUser.email).trim().toLowerCase() : '';
        const normalizedRole = currentUser && currentUser.email
            ? (currentUser.role ? String(currentUser.role).toLowerCase() : (currentUserEmail === 'admin@dernek.org.tr' ? 'admin' : 'member'))
            : '';
        const userKey = currentUserEmail ? `${normalizedRole}:${currentUserEmail}` : 'guest';

        const buildCommentsListData = () => {
            const comments = JSON.parse(localStorage.getItem('comments') || '[]');
            const visibleComments = comments.filter(c => {
                if (!c || !targetIdSet.has(c.targetId)) return false;
                if (c.status === 'approved') return true;
                if (c.status === 'pending' && currentUserEmail && String(c.authorEmail || '').trim().toLowerCase() === currentUserEmail) {
                    return true;
                }
                return false;
            });

            let listHtml = '';
            if (visibleComments.length === 0) {
                listHtml = `<p class="no-comments-msg" style="color: var(--text-muted); font-size: 0.95rem; font-style: italic; margin-bottom: 24px;">Bu içeriğe henüz yorum yapılmamış. İlk yorumu siz yapın!</p>`;
            } else {
                listHtml = visibleComments.map(c => {
                    const pendingBadge = c.status === 'pending'
                        ? `<span style="display: inline-flex; align-items: center; gap: 4px; background: #fef3c7; color: #b45309; font-size: 0.75rem; font-weight: 600; padding: 2px 8px; border-radius: 12px; margin-left: 8px;"><i class="fa-solid fa-clock"></i> Onay Bekliyor</span>`
                        : '';
                    return `
                    <div class="comment-item" style="background: var(--white); padding: 18px; border-radius: 12px; margin-bottom: 16px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                        <div class="comment-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 8px;">
                            <strong style="color: var(--text-main); font-size: 0.95rem; display: inline-flex; align-items: center; flex-wrap: wrap;"><i class="fa-solid fa-user-circle" style="color: var(--primary); margin-right: 6px;"></i> ${escapeCommentHtml(c.authorName)}${pendingBadge}</strong>
                            <span style="font-size: 0.8rem; color: var(--text-muted);">${escapeCommentHtml(c.date)}</span>
                        </div>
                        <p style="color: var(--text-main); font-size: 0.95rem; margin: 0; line-height: 1.55; word-break: break-word;">${escapeCommentHtml(c.content).replace(/\n/g, '<br>')}</p>
                    </div>
                `;
                }).join('');
            }
            const approvedCount = visibleComments.filter(c => c.status === 'approved').length;
            return { listHtml, count: approvedCount };
        };

        // Eğer yorum bileşeni aynı sayfa ve aynı kullanıcı için zaten çizilmişse, formu silmeden (mobil klavyeyi kapatmadan) yalnızca yorum listesini güncelle
        let commentsWrapper = newsDetailContent.querySelector('.comments-widget-container');
        if (
            commentsWrapper &&
            commentsWrapper.getAttribute('data-page-id') === pageId &&
            commentsWrapper.getAttribute('data-user-key') === userKey
        ) {
            const { listHtml, count } = buildCommentsListData();
            const listEl = commentsWrapper.querySelector('.comments-list-wrapper');
            const badgeEl = commentsWrapper.querySelector('.comments-count-badge');
            if (listEl) listEl.innerHTML = listHtml;
            if (badgeEl) badgeEl.textContent = String(count);
            return;
        }

        if (commentsWrapper) {
            commentsWrapper.remove();
        }

        commentsWrapper = document.createElement('div');
        commentsWrapper.className = 'comments-widget-container';
        commentsWrapper.id = 'yorumlar';
        commentsWrapper.setAttribute('data-page-id', pageId);
        commentsWrapper.setAttribute('data-user-key', userKey);
        commentsWrapper.style.marginTop = '48px';
        commentsWrapper.style.paddingTop = '32px';
        commentsWrapper.style.borderTop = '1px solid var(--border-color)';

        const renderFullWidget = () => {
            const { listHtml, count } = buildCommentsListData();
            const isSubDir = window.location.pathname.includes('/member/') || window.location.pathname.includes('/admin/');
            const prefix = isSubDir ? '../' : '';
            let formHtml = '';

            if (currentUser && currentUserEmail) {
                const adminNotice = normalizedRole === 'admin'
                    ? `<div style="background-color: rgba(0, 92, 230, 0.05); border: 1px solid rgba(0, 92, 230, 0.2); padding: 12px 14px; border-radius: 10px; font-size: 0.86rem; color: var(--text-main);">
                        <i class="fa-solid fa-shield-halved" style="color: var(--primary); margin-right: 6px;"></i> Yönetici olarak giriş yaptınız. Bekleyen üye yorumlarını onaylamak için <a href="${prefix}admin/dashboard.html" style="color: var(--primary); font-weight: 600; text-decoration: underline;">Yönetim Paneline</a> gidebilirsiniz.
                       </div>`
                    : '';

                formHtml = `
                    ${adminNotice}
                    <form id="commentSubmitForm" class="mobile-friendly-comment-form" style="margin-top: 20px; display: flex; flex-direction: column; gap: 12px;">
                        <h4 style="font-size: 1.1rem; color: var(--text-main); font-family: var(--font-heading); margin-bottom: 2px;">Bir Yorum Bırakın</h4>
                        <div style="display: flex; align-items: center; gap: 8px; font-size: 0.88rem; color: var(--text-muted); margin-bottom: 2px;">
                            <span><i class="fa-solid fa-user"></i> Yazan: <strong>${escapeCommentHtml(currentUser.fullName || 'Üye')}</strong></span>
                        </div>
                        <div style="position: relative;">
                            <textarea id="commentText" class="form-control" rows="3" placeholder="Yorumunuzu buraya yazın..." style="padding: 14px; border-radius: 12px; font-size: 16px; line-height: 1.5; width: 100%; min-height: 96px; resize: vertical;" required></textarea>
                        </div>
                        <button type="submit" id="commentSubmitBtn" class="btn btn-primary comment-submit-btn" style="align-self: flex-start; min-height: 48px; padding: 12px 24px; font-size: 1rem; touch-action: manipulation; -webkit-appearance: none; cursor: pointer;"><i class="fa-solid fa-paper-plane" style="margin-right: 8px;"></i> Yorum Gönder</button>
                        <div id="commentAlert" role="status" aria-live="polite" style="display: none; padding: 12px 14px; border-radius: 10px; font-size: 0.9rem; background-color: #d1e7dd; color: #0f5132; border: 1px solid #badbcc;"></div>
                    </form>
                `;
            } else {
                const cleanCurrentFile = window.location.pathname.replace(/\/+$/, '').split('/').pop() || 'index.html';
                const currentPath = cleanCurrentFile + (window.location.search || '') + '#yorumlar';
                const loginHref = `${prefix}login.html?redirect=${encodeURIComponent(currentPath)}`;
                const registerHref = `${prefix}uyelik.html?redirect=${encodeURIComponent(currentPath)}`;
                formHtml = `
                    <div style="background-color: var(--bg-color); border: 1px solid var(--border-color); padding: 20px 16px; border-radius: 14px; margin-top: 24px; text-align: center; font-size: 0.95rem; color: var(--text-muted);">
                        <p style="margin: 0 0 14px 0; color: var(--text-main); font-weight: 500;"><i class="fa-solid fa-lock" style="color: var(--primary); margin-right: 6px;"></i> Yorum yapabilmek için üye girişi yapmanız gerekmektedir.</p>
                        <div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center;">
                            <a href="${loginHref}" class="btn btn-primary" style="min-height: 44px; padding: 10px 20px; font-size: 0.92rem;"><i class="fa-solid fa-arrow-right-to-bracket"></i> Giriş Yap</a>
                            <a href="${registerHref}" class="btn btn-outline" style="min-height: 44px; padding: 10px 20px; font-size: 0.92rem;"><i class="fa-solid fa-user-plus"></i> Üye Ol</a>
                        </div>
                    </div>
                `;
            }

            commentsWrapper.innerHTML = `
                <h3 style="font-size: 1.5rem; color: var(--text-main); font-family: var(--font-heading); margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between;">
                    Yorumlar 
                    <span class="comments-count-badge" style="font-size: 1rem; padding: 4px 10px; background-color: var(--border-color); border-radius: 20px; color: var(--text-muted); font-weight: 500;">${count}</span>
                </h3>
                <div class="comments-list-wrapper">
                    ${listHtml}
                </div>
                ${formHtml}
            `;

            const form = commentsWrapper.querySelector('#commentSubmitForm');
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const textarea = commentsWrapper.querySelector('#commentText');
                    const submitBtn = commentsWrapper.querySelector('#commentSubmitBtn');
                    const alertBox = commentsWrapper.querySelector('#commentAlert');
                    const text = textarea ? textarea.value.trim() : '';
                    if (!text) return;

                    const activeUser = readActiveSession() || currentUser;
                    if (!activeUser || !activeUser.email) return;

                    const newComment = {
                        id: 'comm-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
                        targetId: pageId,
                        authorName: activeUser.fullName || 'Üye',
                        authorEmail: activeUser.email,
                        content: text,
                        date: new Date().toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                        status: 'approved'
                    };

                    // Önce yerel hafızaya anında kaydet ve arayüzü hemen güncelle (mobilde ağ gecikmesi yüzünden takılma olmasın)
                    try {
                        const allComments = JSON.parse(localStorage.getItem('comments') || '[]');
                        if (!allComments.some(c => c && c.id === newComment.id)) {
                            allComments.push(newComment);
                            localStorage.setItem('comments', JSON.stringify(allComments));
                        }
                    } catch (storageErr) {
                        console.error("Local comment save error:", storageErr);
                    }

                    if (textarea) {
                        textarea.value = '';
                        textarea.blur();
                    }
                    const updated = buildCommentsListData();
                    const listEl = commentsWrapper.querySelector('.comments-list-wrapper');
                    const badgeEl = commentsWrapper.querySelector('.comments-count-badge');
                    if (listEl) listEl.innerHTML = updated.listHtml;
                    if (badgeEl) badgeEl.textContent = String(updated.count);

                    if (alertBox) {
                        alertBox.textContent = 'Yorumunuz başarıyla yayınlandı!';
                        alertBox.style.display = 'block';
                    }

                    if (submitBtn) {
                        submitBtn.disabled = true;
                        setTimeout(() => {
                            submitBtn.disabled = false;
                        }, 600);
                    }

                    // Arka planda sunucuya / bulut veritabanına senkronize et
                    if (typeof addCommentToServer === 'function') {
                        addCommentToServer(newComment).catch(err => console.error("Error syncing comment:", err));
                    } else if (typeof uploadDataToCloud === 'function') {
                        uploadDataToCloud().catch(err => console.error("Error uploading comment:", err));
                    }
                });
            }
        };

        renderFullWidget();
        newsDetailContent.appendChild(commentsWrapper);
    };


    // Dinamik İçerik Yükleme Fonksiyonu (Hem yerel önbellek hem de sunucu verisi için)
    window.initDynamicContent = () => {
        // 8. Stats Counter Animation güncellemesi
        const stats = document.querySelectorAll('.stat-number');
        const memberStat = Array.from(stats).find(el => el.nextElementSibling && el.nextElementSibling.textContent.includes('Kayıtlı Üye'));
        if (memberStat) {
            const members = JSON.parse(localStorage.getItem('members') || '[]');
            memberStat.setAttribute('data-target', 1000 + members.length);
        }

        // 11. Dinamik Haber Detay Yorum ve Yönetici Güncellemeleri (Statik haber-*.html, blog-*.html, proje-*.html sayfaları dahil)
        const initialNewsDetailContent = document.querySelector('.news-detail-content');
        if (initialNewsDetailContent) {
            const cleanPath = window.location.pathname.replace(/\/+$/, '');
            const pathParts = cleanPath.split('/');
            const filename = pathParts[pathParts.length - 1] || '';
            if (filename && filename !== 'haber-detay.html' && filename !== 'haber-detay') {
                const pageId = filename.replace(/\.html$/i, '') || 'general-news';
                const allAnnouncements = JSON.parse(localStorage.getItem('announcements') || '[]');
                const matchedAnn = allAnnouncements.find(a =>
                    a && (
                        (a.link && a.link.replace(/\.html$/i, '') === pageId) ||
                        a.id === pageId ||
                        a.id === 'ann-' + pageId.replace(/^haber-/, '')
                    )
                );

                if (matchedAnn) {
                    const cleanImg = (u) => (!u ? '' : (u.startsWith('../') ? u.substring(3) : u));
                    const MAX_EXTRA = 7;

                    if (matchedAnn.updatedViaAdmin) {
                        const renderSig = JSON.stringify([
                            matchedAnn.title,
                            matchedAnn.category,
                            matchedAnn.date,
                            matchedAnn.content,
                            matchedAnn.image,
                            matchedAnn.imagePosition,
                            matchedAnn.image1, matchedAnn.image2, matchedAnn.image3, matchedAnn.image4,
                            matchedAnn.image5, matchedAnn.image6, matchedAnn.image7
                        ]);

                        if (initialNewsDetailContent.getAttribute('data-render-sig') !== renderSig) {
                            const preservedComments = initialNewsDetailContent.querySelector('.comments-widget-container');
                            if (preservedComments) preservedComments.remove();

                            const extraImages = {};
                            const extraPositions = {};
                            const usedImages = {};
                            for (let i = 1; i <= MAX_EXTRA; i++) {
                                extraImages[i] = matchedAnn[`image${i}`];
                                extraPositions[i] = matchedAnn[`image${i}Position`] || 'gallery';
                                usedImages[i] = false;
                            }

                            const getInlineImgHTML = (idx) => {
                                const url = cleanImg(extraImages[idx]);
                                if (!url) return '';
                                usedImages[idx] = true;
                                return `
                                    <div class="news-inline-image" style="margin: 28px 0; border-radius: 16px; overflow: hidden; box-shadow: var(--shadow-md); border: 1px solid var(--border-color);">
                                        <img src="${url}" style="width: 100%; height: auto; max-height: 650px; object-fit: contain; background-color: var(--bg-color); display: block;" alt="Haber Görseli ${idx}">
                                    </div>
                                `;
                            };

                            let bodyHTML = '';
                            const paragraphs = (matchedAnn.content || '').split('\n').map(p => p.trim()).filter(p => p);

                            for (let i = 1; i <= MAX_EXTRA; i++) {
                                if (extraImages[i] && extraPositions[i] === 'top') {
                                    bodyHTML += getInlineImgHTML(i);
                                }
                            }

                            paragraphs.forEach((paraText, idx) => {
                                let foundPlaceholder = false;
                                for (let i = 1; i <= MAX_EXTRA; i++) {
                                    if (paraText.includes(`[RESIM${i}]`)) {
                                        bodyHTML += getInlineImgHTML(i);
                                        foundPlaceholder = true;
                                        break;
                                    }
                                }
                                if (!foundPlaceholder) {
                                    bodyHTML += `<p style="margin-bottom: 20px;">${paraText}</p>`;
                                }
                                const currentParaNum = idx + 1;
                                for (let i = 1; i <= MAX_EXTRA; i++) {
                                    if (extraImages[i] && !usedImages[i] && extraPositions[i] === `p${currentParaNum}`) {
                                        bodyHTML += getInlineImgHTML(i);
                                    }
                                }
                            });

                            let galleryHTML = '';
                            let hasUnused = false;
                            for (let i = 1; i <= MAX_EXTRA; i++) {
                                if (extraImages[i] && !usedImages[i]) {
                                    hasUnused = true;
                                    const gUrl = cleanImg(extraImages[i]);
                                    galleryHTML += `
                                        <div style="flex: 1 1 250px; max-width: 350px; border-radius: 12px; overflow: hidden; box-shadow: var(--shadow-sm); border: 1px solid var(--border-color);">
                                            <img src="${gUrl}" style="width: 100%; height: 220px; object-fit: cover; object-position: center top; display: block;" alt="Galeri Görseli ${i}">
                                        </div>
                                    `;
                                }
                            }
                            if (hasUnused) {
                                bodyHTML += `
                                    <div class="dynamic-extra-gallery" style="margin-top: 40px; border-top: 1px solid var(--border-color); padding-top: 30px;">
                                        <h4 style="font-family: 'Outfit', sans-serif; font-size: 1.15rem; margin-bottom: 16px; color: var(--text-main);">Haber Görselleri</h4>
                                        <div style="display: flex; flex-wrap: wrap; gap: 20px;">
                                            ${galleryHTML}
                                        </div>
                                    </div>
                                `;
                            }

                            const mainImageSrc = cleanImg(matchedAnn.image || 'cover-kamp-istisare-toplantisi.webp');
                            const mainImgHTML = mainImageSrc ? `<img src="${mainImageSrc}" alt="${matchedAnn.title}" class="main-img" style="width: 100%; height: auto; max-height: 680px; aspect-ratio: auto; object-fit: contain; background-color: var(--bg-color); border-radius: 20px; margin-bottom: 24px;">` : '';
                            const mainImgTop = (matchedAnn.imagePosition || 'top') === 'top' ? mainImgHTML : '';
                            const mainImgBottom = (matchedAnn.imagePosition || 'top') === 'bottom' ? `<div style="margin-top: 30px;">${mainImgHTML}</div>` : '';

                            initialNewsDetailContent.innerHTML = `
                                ${mainImgTop}
                                <div class="news-meta" style="margin-bottom: 20px; display: flex; gap: 15px; color: var(--text-muted); font-size: 0.9rem;">
                                    <span><i class="fa-solid fa-tag" style="color: var(--primary);"></i> ${matchedAnn.category || 'Kurumsal'}</span>
                                    <span><i class="fa-regular fa-calendar" style="color: var(--primary);"></i> ${matchedAnn.date || ''}</span>
                                </div>
                                <h1 style="font-size: 2.2rem; font-family: 'Outfit', sans-serif; font-weight: 800; margin-bottom: 24px; color: var(--text-main); line-height: 1.3;">${matchedAnn.title}</h1>
                                <div class="news-body-text" style="font-size: 1.05rem; line-height: 1.8; color: var(--text-main); text-align: justify;">
                                    ${bodyHTML}
                                </div>
                                ${mainImgBottom}
                            `;
                            initialNewsDetailContent.setAttribute('data-render-sig', renderSig);
                            if (preservedComments) {
                                initialNewsDetailContent.appendChild(preservedComments);
                            }
                        }
                    }
                }

                const canonicalCommentTargetId = matchedAnn ? matchedAnn.id : pageId;
                const altTargetIds = [pageId, 'ann-' + pageId.replace(/^haber-/, '')];
                window.initCommentsSystem(canonicalCommentTargetId, altTargetIds);
            }
        }

        // Dinamik Haber & Duyuru Entegrasyonu (Public sayfalar için)
        const newsGrid = document.querySelector('.news-grid');
        if (newsGrid) {
            // Çift eklemeyi önlemek için önceden eklenen dinamik kartları temizle
            newsGrid.querySelectorAll('.dynamic-news-card').forEach(el => el.remove());
            
            const announcements = JSON.parse(localStorage.getItem('announcements') || '[]');
            // Duyuruları en yeni üstte olacak şekilde ekleyelim
            announcements.slice().reverse().forEach(ann => {
                let imagePath = ann.image || 'cover-kamp-istisare-toplantisi.webp';
                if (!imagePath.startsWith('data:') && imagePath.startsWith('../')) {
                    imagePath = imagePath.substring(3);
                }
                const targetLink = ann.link || `haber-detay.html?id=${ann.id}`;
                const card = document.createElement('article');
                card.className = 'news-card dynamic-news-card';
                card.innerHTML = `
                    <div class="news-img">
                        <img src="${imagePath}" alt="${ann.title}">
                        <span class="news-date">${ann.date}</span>
                    </div>
                    <div class="news-content">
                        <span class="news-category">${ann.category || 'Kurumsal'}</span>
                        <h3>${ann.title}</h3>
                        <p>${ann.content.substring(0, 150)}${ann.content.length > 150 ? '...' : ''}</p>
                        <a href="${targetLink}" class="read-more">Devamını Oku <i class="fa-solid fa-arrow-right"></i></a>
                    </div>
                `;
                newsGrid.insertBefore(card, newsGrid.firstChild);
            });

            // Haber Listesi Filtreleme Mantığı (Public haberler.html için)
            const filterButtons = document.querySelectorAll('.filter-container .filter-btn');
            if (filterButtons.length > 0) {
                filterButtons.forEach(btn => {
                    // Temiz bir şekilde event dinleyicisini ekle (öncekileri kaldırarak ya da doğrudan)
                    btn.onclick = () => {
                        filterButtons.forEach(b => b.classList.remove('active'));
                        btn.classList.add('active');

                        const filterText = btn.textContent.trim().toLowerCase();
                        const cards = newsGrid.querySelectorAll('.news-card');

                        cards.forEach(card => {
                            const categoryEl = card.querySelector('.news-category');
                            if (!categoryEl) return;
                            
                            const categoryText = categoryEl.textContent.trim().toLowerCase();
                            
                            if (filterText === 'hepsi') {
                                card.style.display = 'block';
                            } else if (filterText === 'eğitim & i̇stihdam' && (categoryText.includes('eğitim') || categoryText.includes('istihdam'))) {
                                card.style.display = 'block';
                            } else if (filterText === 'spor & sosyal' && (categoryText.includes('spor') || categoryText.includes('sosyal'))) {
                                card.style.display = 'block';
                            } else if (categoryText.includes(filterText) || filterText.includes(categoryText)) {
                                card.style.display = 'block';
                            } else {
                                card.style.display = 'none';
                            }
                        });
                    };
                });
            }
        }

        // Slayt Haberleri
        const sliderTrack = document.querySelector('.news-slider-track');
        const dotsContainer = document.querySelector('.slider-dots');
        if (sliderTrack) {
            sliderTrack.innerHTML = '';
            const customSlides = JSON.parse(localStorage.getItem('slider_items') || '[]');
            const announcements = JSON.parse(localStorage.getItem('announcements') || '[]');
            
            // Yönetim panelinden yeni eklenen duyuruları da otomatik olarak slider'a dahil et
            let slides = [];
            if (customSlides && customSlides.length > 0) {
                slides = [...customSlides];
                announcements.slice().reverse().forEach(ann => {
                    const isDefaultStatic = typeof DEFAULT_ANNOUNCEMENTS !== 'undefined' && DEFAULT_ANNOUNCEMENTS.some(d => d.id === ann.id);
                    const alreadyInSlider = slides.some(s =>
                        s.id === ann.id ||
                        s.id === 'slide-' + ann.id ||
                        s.title === ann.title ||
                        (s.link && s.link.includes(ann.id))
                    );
                    if (!isDefaultStatic && !alreadyInSlider) {
                        slides.unshift({
                            id: 'slide-' + ann.id,
                            title: ann.title,
                            category: ann.category || 'Duyuru',
                            content: ann.content || '',
                            image: ann.image || 'cover-kamp-istisare-toplantisi.webp',
                            date: ann.date || '',
                            link: ann.link || `haber-detay.html?id=${ann.id}`
                        });
                    }
                });
                slides.sort((a, b) => {
                    const dateCmp = (b.date || '').localeCompare(a.date || '');
                    if (dateCmp !== 0) return dateCmp;
                    const defA = typeof DEFAULT_SLIDES !== 'undefined' ? DEFAULT_SLIDES.findIndex(d => d.id === a.id) : -1;
                    const defB = typeof DEFAULT_SLIDES !== 'undefined' ? DEFAULT_SLIDES.findIndex(d => d.id === b.id) : -1;
                    if (defA === -1 && defB !== -1) return -1;
                    if (defA !== -1 && defB === -1) return 1;
                    if (defA !== -1 && defB !== -1) return defA - defB;
                    return 0;
                });
                slides = slides.slice(0, 10);
            } else {
                slides = announcements.slice(0, 10);
            }
            
            slides.forEach(slideItem => {
                let imagePath = slideItem.image || 'cover-kamp-istisare-toplantisi.webp';
                if (!imagePath.startsWith('data:') && imagePath.startsWith('../')) {
                    imagePath = imagePath.substring(3);
                }
                const slide = document.createElement('div');
                slide.className = 'news-slide';
                
                const targetLink = slideItem.link || `haber-detay.html?id=${slideItem.id}`;
                const contentText = slideItem.content || '';
                
                slide.innerHTML = `
                    <a href="${targetLink}" class="news-slide-media" aria-label="${slideItem.title}">
                        <div class="news-slide-backdrop" style="background-image: url('${imagePath}');"></div>
                        <img src="${imagePath}" alt="${slideItem.title}" class="news-slide-img">
                    </a>
                    <div class="news-slide-content">
                        <div class="news-slide-meta">
                            <span class="news-slide-category">${slideItem.category || 'Duyuru'}</span>
                            <span class="news-slide-date">${slideItem.date || ''}</span>
                        </div>
                        <h3 class="news-slide-title">${slideItem.title}</h3>
                        <p class="news-slide-desc">${contentText.substring(0, 160)}${contentText.length > 160 ? '...' : ''}</p>
                        <a href="${targetLink}" class="btn btn-primary">Detaylı Bilgi <i class="fa-solid fa-arrow-right"></i></a>
                    </div>
                `;
                sliderTrack.appendChild(slide);
            });

            // Slider kontrol ve otomatik dönme mantığı
            const totalSlides = sliderTrack.querySelectorAll('.news-slide').length;
            let currentNewsSlide = 0;

            const startAutoSlide = () => {
                if (window.newsSliderInterval) clearInterval(window.newsSliderInterval);
                window.newsSliderInterval = setInterval(() => {
                    updateSlider(currentNewsSlide + 1);
                }, 7000);
            };

            const updateSlider = (index) => {
                if (totalSlides === 0) return;
                if (index < 0) {
                    currentNewsSlide = totalSlides - 1;
                } else if (index >= totalSlides) {
                    currentNewsSlide = 0;
                } else {
                    currentNewsSlide = index;
                }
                sliderTrack.style.transform = `translateX(-${currentNewsSlide * 100}%)`;

                const dots = dotsContainer ? dotsContainer.querySelectorAll('.dot') : [];
                dots.forEach((dot, idx) => {
                    if (idx === currentNewsSlide) {
                        dot.classList.add('active');
                    } else {
                        dot.classList.remove('active');
                    }
                });
            };

            if (window.newsSliderInterval) {
                clearInterval(window.newsSliderInterval);
            }

            // Yeni slaytlara göre gösterge noktalarını (dots) yeniden oluşturalım ve tıklama olayı ekleyelim
            if (dotsContainer) {
                dotsContainer.innerHTML = '';
                for (let i = 0; i < totalSlides; i++) {
                    const dot = document.createElement('span');
                    dot.className = i === 0 ? 'dot active' : 'dot';
                    dot.setAttribute('data-index', i);
                    dot.addEventListener('click', () => {
                        updateSlider(i);
                        startAutoSlide();
                    });
                    dotsContainer.appendChild(dot);
                }
            }

            // Ön ve arka butonlara tıklama olayı
            const container = sliderTrack.closest('.news-slider-container');
            if (container) {
                const prevBtn = container.querySelector('.prev-btn');
                const nextBtn = container.querySelector('.next-btn');

                if (prevBtn) {
                    prevBtn.replaceWith(prevBtn.cloneNode(true));
                    const newPrevBtn = container.querySelector('.prev-btn');
                    newPrevBtn.addEventListener('click', () => {
                        updateSlider(currentNewsSlide - 1);
                        startAutoSlide();
                    });
                }
                if (nextBtn) {
                    nextBtn.replaceWith(nextBtn.cloneNode(true));
                    const newNextBtn = container.querySelector('.next-btn');
                    newNextBtn.addEventListener('click', () => {
                        updateSlider(currentNewsSlide + 1);
                        startAutoSlide();
                    });
                }

                // Fare manşetin üzerindeyken geçişi durdur, çekilince devam ettir
                container.onmouseenter = () => {
                    if (window.newsSliderInterval) clearInterval(window.newsSliderInterval);
                };
                container.onmouseleave = () => {
                    startAutoSlide();
                };
            }

            startAutoSlide();
        }

        // Dinamik Instagram Paylaşımları Yükleyici
        const instagramScrollContainer = document.getElementById('instagramScrollContainer');
        if (instagramScrollContainer) {
            const posts = JSON.parse(localStorage.getItem('instagram_posts') || '[]');
            if (posts.length > 0) {
                instagramScrollContainer.innerHTML = '';
                posts.forEach(post => {
                    let imagePath = post.image || 'cover-kamp-tanitim-videosu.webp';
                    if (imagePath.startsWith('../')) {
                        imagePath = imagePath.substring(3);
                    }
                    const card = document.createElement('a');
                    card.href = post.link;
                    card.target = '_blank';
                    card.rel = 'noopener';
                    card.className = 'instagram-reel-card';
                    card.innerHTML = `
                        <div style="width: 100%; height: 100%; background-image: linear-gradient(rgba(0,0,0,0.1), rgba(0,0,0,0.7)), url('${imagePath}'); background-size: cover; background-position: center;"></div>
                        <div class="reel-overlay" style="position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 24px; color: white; text-align: left; background: rgba(0, 0, 0, 0.25); transition: background 0.3s ease;">
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <i class="fa-brands fa-instagram" style="font-size: 1.5rem; color: #ffffff;"></i>
                                <span style="font-weight: 600; font-size: 0.9rem; color: #ffffff;">${post.username || '@koprusu.gonul'}</span>
                            </div>
                            <div style="text-align: center; margin-bottom: auto; margin-top: auto;">
                                <div style="width: 64px; height: 64px; border-radius: 50%; background-color: rgba(255,255,255,0.9); display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(0,0,0,0.3); color: #e1306c; font-size: 1.5rem; transition: transform 0.3s ease;" class="play-btn">
                                    <i class="fa-solid fa-play" style="margin-left: 4px; color: #e1306c;"></i>
                                </div>
                            </div>
                            <div>
                                <h4 style="margin: 0 0 8px 0; font-size: 1.15rem; font-family: 'Outfit', sans-serif; font-weight: 600; text-shadow: 0 2px 4px rgba(0,0,0,0.6); color: #ffffff;">${post.title}</h4>
                                <span style="font-size: 0.8rem; opacity: 0.9; color: #cbd5e1;"><i class="fa-solid fa-square-arrow-up-right"></i> Instagram'da İzlemek İçin Tıklayın</span>
                            </div>
                        </div>
                    `;
                    instagramScrollContainer.appendChild(card);
                });
            } else {
                instagramScrollContainer.innerHTML = '<p style="color: var(--text-muted); font-style: italic;">Henüz öne çıkarılan Instagram paylaşımı eklenmemiş.</p>';
            }
        }

        // Dinamik Haber Ticker (Akan Yazı)
        const tickerContent = document.querySelector('.ticker-content');
        if (tickerContent) {
            const announcements = JSON.parse(localStorage.getItem('announcements') || '[]');
            if (announcements.length > 0) {
                const isSubDir = window.location.pathname.includes('/member/') || window.location.pathname.includes('/admin/');
                const prefix = isSubDir ? '../' : '';
                
                tickerContent.innerHTML = '';
                // En yeni haberler en başta görünecek şekilde sırala ve haber sayısına göre rahat okunacak hızda akıt
                announcements.forEach(ann => {
                    const link = ann.link || `${prefix}haber-detay.html?id=${ann.id}`;
                    const dateParts = ann.date ? ann.date.split('-') : [];
                    const formattedDate = dateParts.length === 3 ? `[${dateParts[2]}.${dateParts[1]}.${dateParts[0]}]` : `[${ann.date || ''}]`;
                    
                    const a = document.createElement('a');
                    a.href = link;
                    a.innerHTML = `<span class="ticker-date">${formattedDate}</span> ${ann.title}`;
                    tickerContent.appendChild(a);
                });
                const durationSec = Math.max(70, Math.round(announcements.length * 9.5));
                tickerContent.style.animationDuration = `${durationSec}s`;
            }
        }
    };

    // İlk yüklemede yerel önbellek verileriyle göster
    window.initDynamicContent();

    // Eğer auth-shared.js henüz senkronizasyon başlatmadıysa arka planda başlat
    if (!window.__initialSyncPromise && typeof syncDataFromServer === 'function') {
        window.__initialSyncPromise = syncDataFromServer();
    }

    // Bulut verisi senkronize olduğunda arayüzü otomatik güncelle
    window.addEventListener('cloudDataSynced', () => {
        window.initDynamicContent();
    });

    // Mobil Safari / Chrome Geri-İleri önbelleğinden (bfcache) dönüldüğünde oturum durumunu ve yorum formunu anında yenile
    window.addEventListener('pageshow', () => {
        updateHeaderSessionButtons();
        window.initDynamicContent();
        if (typeof window.renderDynamicNewsDetail === 'function') {
            window.renderDynamicNewsDetail();
        }
    });

    window.addEventListener('storage', (e) => {
        if (!e.key || e.key === 'dernek_session' || e.key === 'comments' || e.key === 'members') {
            updateHeaderSessionButtons();
            window.initDynamicContent();
            if (typeof window.renderDynamicNewsDetail === 'function') {
                window.renderDynamicNewsDetail();
            }
        }
    });

    // Canlı Cihazlar Arası Otomatik Senkronizasyon (Telefondan yapılan yorum ve üyeliklerin bilgisayarda yenilemeden görünmesi için)
    let publicLiveSyncBusy = false;
    const runPublicLiveSync = async () => {
        if (publicLiveSyncBusy || document.hidden || typeof syncDataFromServer !== 'function') return;
        publicLiveSyncBusy = true;
        try {
            const prevComments = localStorage.getItem('comments') || '';
            const prevMembers = localStorage.getItem('members') || '';
            await syncDataFromServer(true);
            const nextComments = localStorage.getItem('comments') || '';
            const nextMembers = localStorage.getItem('members') || '';
            if (prevComments !== nextComments || prevMembers !== nextMembers) {
                window.initDynamicContent();
                if (typeof window.renderDynamicNewsDetail === 'function') {
                    window.renderDynamicNewsDetail();
                }
            }
        } catch (_) {
        } finally {
            publicLiveSyncBusy = false;
        }
    };

    const pollIntervalMs = document.querySelector('.comments-widget-container, .news-detail-content, #dynamicNewsContent') ? 6000 : 12000;
    setInterval(runPublicLiveSync, pollIntervalMs);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) runPublicLiveSync();
    });
    window.addEventListener('focus', runPublicLiveSync);

    // 13. Haber Resimleri Lightbox (Tıklayınca Büyütme)
    const initLightbox = () => {
        let lightbox = document.querySelector('.lightbox-overlay');
        if (!lightbox) {
            lightbox = document.createElement('div');
            lightbox.className = 'lightbox-overlay';
            lightbox.innerHTML = `
                <div class="lightbox-img-wrapper">
                    <button class="lightbox-close" aria-label="Kapat"><i class="fa-solid fa-xmark"></i></button>
                    <img class="lightbox-img" src="" alt="Büyütülmüş Görsel">
                    <div class="lightbox-caption"></div>
                </div>
            `;
            document.body.appendChild(lightbox);
            
            // Kapatma olayları
            lightbox.addEventListener('click', (e) => {
                if (e.target === lightbox || e.target.closest('.lightbox-close') || e.target === lightbox.querySelector('.lightbox-img-wrapper')) {
                    lightbox.classList.remove('active');
                }
            });
            
            // ESC tuşu ile kapatma
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && lightbox.classList.contains('active')) {
                    lightbox.classList.remove('active');
                }
            });
        }
        
        const lightboxImg = lightbox.querySelector('.lightbox-img');
        const lightboxCaption = lightbox.querySelector('.lightbox-caption');
        
        // Dinamik olarak yüklenen görseller için event delegation kullanıyoruz
        document.addEventListener('click', (e) => {
            const targetImg = e.target.closest('.news-detail-content img, .news-body-text img, #dynamicNewsContent img, .sidebar-news-item img');
            if (targetImg) {
                e.preventDefault();
                lightboxImg.src = targetImg.src;
                lightboxCaption.textContent = targetImg.alt || 'Görsel';
                lightbox.classList.add('active');
            }
        });
    };
    
    initLightbox();

    // 14. İletişim Sayfası Mesaj Gönderim Kaydı (Gelen Kutusu/Suggestions Entegrasyonu)
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const subject = document.getElementById('subject').value.trim();
            const message = document.getElementById('message').value.trim();

            if (!name || !email || !subject || !message) return;

            const suggestions = JSON.parse(localStorage.getItem('suggestions') || '[]');
            const newSuggestion = {
                id: 'sug-' + Date.now(),
                authorName: name,
                authorEmail: email,
                subject: '[İletişim Sayfası] ' + subject,
                message: message,
                date: new Date().toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
            };

            suggestions.push(newSuggestion);

            localStorage.setItem('suggestions', JSON.stringify(suggestions));

            // Send to server
            if (typeof addSuggestionToServer === 'function') {
                addSuggestionToServer(newSuggestion).catch(err => console.error("Error saving suggestion on server:", err));
            } else if (typeof uploadDataToCloud === 'function') {
                uploadDataToCloud().catch(err => console.error("Error saving suggestion on server:", err));
            }
            contactForm.reset();
            alert('Mesajınız yönetim kuruluna iletilmiştir. Geri bildiriminiz için teşekkür ederiz!');
        });
    }
});


