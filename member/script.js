// member/script.js - Üye Portalı Etkileşim Kodları

document.addEventListener("DOMContentLoaded", () => {
    const normalizeMemberEmail = (e) => String(e || "").trim().toLowerCase();
    const escapePortalHtml = (str) => String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    // 1. Yetki ve Oturum Kontrolü
    let session = null;
    if (typeof getCurrentUser === "function") {
        session = getCurrentUser();
    } else {
        try {
            const raw = localStorage.getItem("dernek_session") || (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("dernek_session") : null);
            session = raw ? JSON.parse(raw) : null;
        } catch (_) {
            session = null;
        }
    }
    if (!session || !session.email || (session.role && String(session.role).toLowerCase() !== "member")) {
        window.location.href = "../login.html";
        return;
    }

    // Database'den güncel üye bilgisini çek (büyük/küçük harf duyarsız; henüz senkronize olmadıysa oturum bilgisini yedek olarak kullan)
    let members = JSON.parse(localStorage.getItem("members") || "[]");
    let currentUser = members.find(m => m && normalizeMemberEmail(m.email) === normalizeMemberEmail(session.email)) || {
        email: session.email,
        fullName: session.fullName || "Üye",
        memberNo: session.memberNo || "",
        duesDebt: 0,
        status: "approved"
    };

    // 2. Üye Bilgilerini Sidebar, Header ve Dijital Üye Kartına Güvenli Yazma (eksik alanlarda çökmez)
    const sidebarName = document.querySelector(".sidebar-user .user-name");
    const sidebarNo = document.querySelector(".sidebar-user .user-role");
    const cardName = document.getElementById("cardMemberName");
    const cardNo = document.getElementById("cardMemberNo");
    const cardTc = document.getElementById("cardMemberTc");
    const cardBlood = document.getElementById("cardMemberBlood");
    const cardDisability = document.getElementById("cardMemberDisability");

    const formatMaskedTc = (tc) => {
        if (!tc) return "Belirtilmedi";
        const str = String(tc).trim();
        return /^\d{11}$/.test(str) ? str.replace(/(\d{3})\d{5}(\d{3})/, "$1*****$2") : str;
    };

    const formatDisability = (user) => {
        if (user.disabilityRatio && user.disabilityType) {
            return `%${user.disabilityRatio} (${user.disabilityType})`;
        }
        if (user.disabilityRatio) return `%${user.disabilityRatio}`;
        if (user.disabilityType) return user.disabilityType;
        return "Belirtilmedi";
    };

    const updateMemberIdentityUI = () => {
        if (sidebarName) sidebarName.textContent = currentUser.fullName || "Üye";
        if (sidebarNo) sidebarNo.textContent = currentUser.memberNo || "Üye";
        if (cardName) cardName.textContent = currentUser.fullName || "Üye";
        if (cardNo) cardNo.textContent = currentUser.memberNo || "Atanmadı";
        if (cardTc) cardTc.textContent = formatMaskedTc(currentUser.tcNo);
        if (cardBlood) cardBlood.textContent = currentUser.bloodGroup ? `${currentUser.bloodGroup} Rh` : "Belirtilmedi";
        if (cardDisability) cardDisability.textContent = formatDisability(currentUser);
    };

    updateMemberIdentityUI();

    // 4. Aidat Durumu Güncelle
    const duesAmount = document.getElementById("duesDebtAmount");
    const payDuesBtn = document.getElementById("payDuesBtn");
    
    const updateDuesUI = () => {
        const debtVal = Number(currentUser.duesDebt || 0);
        if (duesAmount) {
            duesAmount.textContent = debtVal + " TL";
            if (debtVal === 0) {
                duesAmount.style.color = "#0f5132";
                if (payDuesBtn) {
                    payDuesBtn.innerHTML = `<i class="fa-solid fa-circle-check"></i> Ödendi`;
                    payDuesBtn.disabled = true;
                    payDuesBtn.style.backgroundColor = "#d1e7dd";
                    payDuesBtn.style.color = "#0f5132";
                    payDuesBtn.style.cursor = "default";
                }
            } else {
                duesAmount.style.color = "#ef4444";
            }
        }
    };
    
    updateDuesUI();

    // Aidat Ödeme Etkileşimi
    if (payDuesBtn) {
        payDuesBtn.addEventListener("click", () => {
            const confirmPayment = confirm("Dernek yıllık üyelik aidat ödemesini (360 TL) simüle etmek istiyor musunuz?");
            if (confirmPayment) {
                // Update in memory and localStorage
                currentUser.duesDebt = 0;
                
                const userIdx = members.findIndex(m => m && normalizeMemberEmail(m.email) === normalizeMemberEmail(currentUser.email));
                if (userIdx !== -1) {
                    members[userIdx] = currentUser;
                    localStorage.setItem("members", JSON.stringify(members));
                }

                // Send to server
                uploadDataToCloud().catch(err => console.error(err));

                alert("Ödeme işleminiz başarıyla simüle edilmiştir. Teşekkür ederiz!");
                updateDuesUI();
            }
        });
    }

    // 5. Duyuruları Listeleme ve Mobil Uyumlu Yorum Gönderme
    const announcementsContainer = document.getElementById("announcementsList");
    const renderAnnouncements = () => {
        if (!announcementsContainer) return;

        // Kullanıcı o sırada bir duyuruya yorum yazıyorsa yazdığı metni ve odağı koru
        const activeEl = document.activeElement;
        const activeInputId = (activeEl && activeEl.classList && activeEl.classList.contains("ann-comment-input")) ? activeEl.id : null;
        const draftValues = {};
        announcementsContainer.querySelectorAll(".ann-comment-input").forEach(inp => {
            if (inp.value) draftValues[inp.id] = inp.value;
        });

        const announcements = JSON.parse(localStorage.getItem("announcements") || "[]");
        
        if (announcements.length === 0) {
            announcementsContainer.innerHTML = "<p>Yayınlanmış duyuru bulunmamaktadır.</p>";
            return;
        }

        const comments = JSON.parse(localStorage.getItem("comments") || "[]");
        const myEmail = normalizeMemberEmail(currentUser.email);

        const resolvePortalImg = (img) => {
            if (!img) return "";
            if (img.startsWith("data:") || img.startsWith("http://") || img.startsWith("https://") || img.startsWith("../")) {
                return img;
            }
            return "../" + img;
        };

        announcementsContainer.innerHTML = announcements.map(ann => {
            const altId = ann.link ? ann.link.replace(/\.html$/i, "") : "";
            const annComments = comments.filter(c => {
                if (!c) return false;
                const matchesTarget = c.targetId === ann.id || (altId && c.targetId === altId);
                if (!matchesTarget) return false;
                if (c.status === "approved") return true;
                if (c.status === "pending" && myEmail && normalizeMemberEmail(c.authorEmail) === myEmail) return true;
                return false;
            });
            const approvedCount = annComments.filter(c => c.status === "approved").length;
            const imgSrc = resolvePortalImg(ann.image);
            
            return `
                <div class="announcement-item">
                    <div class="announcement-meta">
                        <span><i class="fa-solid fa-bullhorn"></i> Dernek Duyurusu</span>
                        <span>${escapePortalHtml(ann.date)}</span>
                    </div>
                    <div class="announcement-title">${escapePortalHtml(ann.title)}</div>
                    ${imgSrc ? `<img src="${imgSrc}" alt="${escapePortalHtml(ann.title)}" class="announcement-image" style="width: 100%; max-height: 250px; object-fit: cover; border-radius: 12px; margin-top: 8px; margin-bottom: 12px;">` : ''}
                    <div class="announcement-content">${escapePortalHtml(ann.content).replace(/\n/g, "<br>")}</div>
                    
                    <!-- Duyuru Yorum Kutusu -->
                    <div class="ann-comments-section" style="margin-top: 14px; background: var(--bg-color); padding: 12px; border-radius: 10px;">
                        <h5 style="margin: 0 0 8px 0; font-size: 0.88rem; color: var(--text-main);"><i class="fa-solid fa-comments"></i> Yorumlar (${approvedCount})</h5>
                        <div class="ann-comments-list" id="list-ann-comment-${ann.id}" style="max-height: 180px; overflow-y: auto; margin-bottom: 10px;">
                            ${annComments.map(c => {
                                const pendingTag = c.status === "pending"
                                    ? `<span style="background: #fef3c7; color: #b45309; font-size: 0.7rem; font-weight: 600; padding: 1px 6px; border-radius: 8px; margin-left: 6px;">Onay Bekliyor</span>`
                                    : "";
                                return `
                                <div style="font-size: 0.85rem; margin-bottom: 6px; border-bottom: 1px dashed var(--border-color); padding-bottom: 6px; word-break: break-word;">
                                    <strong>${escapePortalHtml(c.authorName)}${pendingTag}:</strong> ${escapePortalHtml(c.content)}
                                </div>
                            `;
                            }).join('') || '<p style="font-size: 0.8rem; color: var(--text-muted); margin: 0;">Bu duyuruya henüz yorum yapılmamış.</p>'}
                        </div>
                        <form class="ann-comment-form" data-ann-id="${ann.id}" style="display: flex; gap: 8px; align-items: stretch;">
                            <input type="text" class="ann-comment-input" enterkeyhint="send" placeholder="Yorum yazın..." id="input-ann-comment-${ann.id}" style="flex: 1; min-width: 0; padding: 10px 12px; font-size: 16px; border-radius: 10px; border: 1px solid var(--border-color); background: var(--card-bg); color: var(--text-main); outline: none;">
                            <button type="submit" class="btn btn-primary btn-submit-ann-comment" data-ann-id="${ann.id}" aria-label="Yorum Gönder" style="padding: 10px 16px; min-height: 44px; font-size: 0.95rem; border-radius: 10px; touch-action: manipulation; flex-shrink: 0;"><i class="fa-solid fa-paper-plane"></i></button>
                        </form>
                        <div id="alert-ann-comment-${ann.id}" role="status" aria-live="polite" style="display: none; font-size: 0.8rem; color: #0f5132; background: #d1e7dd; border: 1px solid #badbcc; padding: 8px 10px; border-radius: 8px; margin-top: 8px;">Yorumunuz başarıyla yayınlandı!</div>
                    </div>
                </div>
            `;
        }).join('');

        // Korunan taslak metinleri geri yükle
        Object.keys(draftValues).forEach(inpId => {
            const el = document.getElementById(inpId);
            if (el) el.value = draftValues[inpId];
        });
        if (activeInputId) {
            const focusEl = document.getElementById(activeInputId);
            if (focusEl) focusEl.focus();
        }

        // Yorum gönderme formlarına listener ekle (hem buton tıklaması hem mobil klavye Gönder/Enter tuşu çalışır)
        document.querySelectorAll(".ann-comment-form").forEach(formEl => {
            formEl.addEventListener("submit", (e) => {
                e.preventDefault();
                const annId = formEl.getAttribute("data-ann-id");
                const commentInput = document.getElementById(`input-ann-comment-${annId}`);
                const text = commentInput ? commentInput.value.trim() : "";
                
                if (!text) return;
                
                const newComment = {
                    id: "comm-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
                    targetId: annId,
                    authorName: currentUser.fullName || "Üye",
                    authorEmail: currentUser.email,
                    content: text,
                    date: new Date().toLocaleString("tr-TR", { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                    status: "approved"
                };

                try {
                    const allComments = JSON.parse(localStorage.getItem("comments") || "[]");
                    if (!allComments.some(c => c && c.id === newComment.id)) {
                        allComments.push(newComment);
                        localStorage.setItem("comments", JSON.stringify(allComments));
                    }
                } catch (err) {
                    console.error("Local comment save error:", err);
                }

                if (commentInput) {
                    commentInput.value = "";
                    commentInput.blur();
                }
                
                renderAnnouncements();
                const alertDiv = document.getElementById(`alert-ann-comment-${annId}`);
                if (alertDiv) {
                    alertDiv.style.display = "block";
                    setTimeout(() => {
                        alertDiv.style.display = "none";
                    }, 5000);
                }

                if (typeof addCommentToServer === "function") {
                    addCommentToServer(newComment).catch(err => console.error("Comment sync error:", err));
                } else if (typeof uploadDataToCloud === "function") {
                    uploadDataToCloud().catch(err => console.error("Comment upload error:", err));
                }
            });
        });
    };

    renderAnnouncements();

    // 6. Talep / Öneri Gönderme
    const suggestionForm = document.getElementById("suggestionForm");
    if (suggestionForm) {
        suggestionForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const subject = document.getElementById("sugSubject").value.trim();
            const message = document.getElementById("sugMessage").value.trim();
            const alertBox = document.getElementById("suggestionAlert");

            if (!subject || !message) return;

            const suggestions = JSON.parse(localStorage.getItem("suggestions") || "[]");
            const newSuggestion = {
                id: "sug-" + Date.now(),
                authorName: currentUser.fullName,
                authorEmail: currentUser.email,
                subject: subject,
                message: message,
                date: new Date().toLocaleString("tr-TR", { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
            };
            suggestions.push(newSuggestion);

            localStorage.setItem("suggestions", JSON.stringify(suggestions));

            // Send to server
            if (typeof addSuggestionToServer === "function") {
                addSuggestionToServer(newSuggestion).catch(err => console.error(err));
            } else {
                uploadDataToCloud().catch(err => console.error(err));
            }

            suggestionForm.reset();

            alertBox.style.display = "block";
            setTimeout(() => {
                alertBox.style.display = "none";
            }, 4000);
        });
    }

    // 7. Profil Güncelleme Formu (`profile.html` varsa)
    const profileForm = document.getElementById("profileForm");
    if (profileForm) {
        // Mevcut bilgileri form alanlarına doldur
        document.getElementById("pName").value = currentUser.fullName;
        document.getElementById("pPhone").value = currentUser.phone || "";
        document.getElementById("pEmail").value = currentUser.email;
        document.getElementById("pEducation").value = currentUser.education || "";
        document.getElementById("pAddress").value = currentUser.address || "";
        
        if (currentUser.disabilityType) {
            document.getElementById("pDisabilityType").value = currentUser.disabilityType;
            document.getElementById("pDisabilityRatio").value = currentUser.disabilityRatio;
        }

        profileForm.addEventListener("submit", (e) => {
            e.preventDefault();
            
            currentUser.fullName = document.getElementById("pName").value.trim();
            currentUser.phone = document.getElementById("pPhone").value.trim();
            currentUser.education = document.getElementById("pEducation").value;
            currentUser.address = document.getElementById("pAddress").value.trim();
            
            const userIdx = members.findIndex(m => m && normalizeMemberEmail(m.email) === normalizeMemberEmail(currentUser.email));
            if (userIdx !== -1) {
                members[userIdx] = currentUser;
                localStorage.setItem("members", JSON.stringify(members));
                
                // Update header session just in case name changed
                const sessionCopy = JSON.parse(localStorage.getItem("dernek_session"));
                sessionCopy.fullName = currentUser.fullName;
                localStorage.setItem("dernek_session", JSON.stringify(sessionCopy));
            }

            // Send to server
            if (typeof addSuggestionToServer === "function") {
                addSuggestionToServer(newSuggestion).catch(err => console.error(err));
            } else {
                uploadDataToCloud().catch(err => console.error(err));
            }

            const alertBox = document.getElementById("profileAlert");
            alertBox.style.display = "block";
            
            if (sidebarName) sidebarName.textContent = currentUser.fullName;
            
            setTimeout(() => {
                alertBox.style.display = "none";
            }, 3000);
        });
    }

    // 8. Dark Mode Gece Teması Senkronu
    const themeBtn = document.getElementById("themeTogglePortal");
    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            document.body.classList.toggle("dark-mode");
            const isDark = document.body.classList.contains("dark-mode");
            localStorage.setItem("dark-mode", isDark);
            
            const icon = themeBtn.querySelector("i");
            if (isDark) {
                icon.className = "fa-solid fa-sun";
            } else {
                icon.className = "fa-solid fa-moon";
            }
        });
        
        // Tercihi yükle
        const savedDarkMode = localStorage.getItem("dark-mode");
        if (savedDarkMode === "true") {
            document.body.classList.add("dark-mode");
            const icon = themeBtn.querySelector("i");
            if (icon) icon.className = "fa-solid fa-sun";
        }
    }

    // 9. Çıkış Yap Butonu
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            if (typeof clearCurrentUserSession === "function") {
                clearCurrentUserSession();
            } else {
                localStorage.removeItem("dernek_session");
                try { sessionStorage.removeItem("dernek_session"); } catch (_) {}
            }
            window.location.href = "../index.html";
        });
    }

    // Sunucudan güncel verileri çekip arayüzü tazeleyen fonksiyon
    const syncMemberData = async () => {
        try {
            await syncDataFromServer();
            members = JSON.parse(localStorage.getItem("members") || "[]");
            const updatedCurrentUser = members.find(m => m && normalizeMemberEmail(m.email) === normalizeMemberEmail(session.email));
            if (updatedCurrentUser) {
                if (updatedCurrentUser.status === "rejected") {
                    if (typeof clearCurrentUserSession === "function") {
                        clearCurrentUserSession();
                    } else {
                        localStorage.removeItem("dernek_session");
                    }
                    window.location.href = "../login.html";
                    return;
                }
                currentUser = updatedCurrentUser;
                updateMemberIdentityUI();
                
                // Profil formu alanlarını güncelle (kullanıcı düzenlemiyorsa)
                if (profileForm && !profileForm.contains(document.activeElement)) {
                    document.getElementById("pName").value = currentUser.fullName || "";
                    document.getElementById("pPhone").value = currentUser.phone || "";
                    document.getElementById("pEmail").value = currentUser.email || "";
                    if (currentUser.education) document.getElementById("pEducation").value = currentUser.education;
                    document.getElementById("pAddress").value = currentUser.address || "";
                    document.getElementById("pDisabilityType").value = currentUser.disabilityType || "";
                    document.getElementById("pDisabilityRatio").value = currentUser.disabilityRatio || "";
                }
                
                updateDuesUI();
            }
            renderAnnouncements();
        } catch (e) {
            console.error("Member data sync failed:", e);
        }
    };

    // Arka planda sunucu verilerini çek ve portalı canlı güncel tut
    syncMemberData();
    setInterval(() => {
        if (!document.hidden) syncMemberData();
    }, 8000);
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) syncMemberData();
    });
});
