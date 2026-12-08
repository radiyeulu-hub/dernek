// admin/script.js - Yönetici Paneli Etkileşim Kodları

document.addEventListener("DOMContentLoaded", () => {
    // 1. Yetki Kontrolü
    const session = typeof getCurrentUser === "function"
        ? getCurrentUser()
        : (localStorage.getItem("dernek_session") ? JSON.parse(localStorage.getItem("dernek_session")) : null);
    if (!session || String(session.role || "").toLowerCase() !== "admin") {
        window.location.href = "../login.html";
        return;
    }

    // 2. Admin Adını Sidebar'a Yaz
    const sidebarName = document.querySelector(".sidebar-user .user-name");
    if (sidebarName) sidebarName.textContent = session.fullName;

    // 3. Tab Değiştirme Sistemi
    const tabBtns = document.querySelectorAll(".tab-btn");
    const tabContents = document.querySelectorAll(".tab-content");

    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const targetTab = btn.getAttribute("data-tab");
            
            tabBtns.forEach(b => b.classList.remove("active"));
            tabContents.forEach(c => c.classList.remove("active"));

            btn.classList.add("active");
            document.getElementById(targetTab + "Tab").classList.add("active");
        });
    });

    // 4. İstatistikleri Hesaplama ve Yazma
    const updateStats = () => {
        const members = JSON.parse(localStorage.getItem("members") || "[]");
        const comments = JSON.parse(localStorage.getItem("comments") || "[]");
        const announcements = JSON.parse(localStorage.getItem("announcements") || "[]");

        const approvedCount = members.filter(m => m.status === "approved").length;
        const pendingAppsCount = members.filter(m => m.status === "pending").length;
        const totalCommentsCount = comments.length;
        const pendingCommentsCount = comments.filter(c => c.status === "pending").length;
        const activeAnnouncementsCount = announcements.length;

        const elApproved = document.getElementById("statTotalMembers");
        const elPendingApps = document.getElementById("statPendingApps");
        const elPendingComments = document.getElementById("statPendingComments");
        const elActiveAnnouncements = document.getElementById("statActiveAnnouncements");

        if (elApproved) elApproved.textContent = approvedCount;
        if (elPendingApps) elPendingApps.textContent = pendingAppsCount;
        if (elPendingComments) {
            elPendingComments.textContent = pendingCommentsCount > 0
                ? `${totalCommentsCount} (${pendingCommentsCount} Bekleyen)`
                : String(totalCommentsCount);
        }
        if (elActiveAnnouncements) elActiveAnnouncements.textContent = activeAnnouncementsCount;
    };

    // 5. Başvuruları Listeleme
    const renderApplications = () => {
        const appTableBody = document.getElementById("applicationsTableBody");
        if (!appTableBody) return;

        const members = JSON.parse(localStorage.getItem("members") || "[]");
        const pendingMembers = members.filter(m => m.status === "pending");

        if (pendingMembers.length === 0) {
            appTableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">Bekleyen başvuru bulunmamaktadır.</td></tr>`;
            return;
        }

        appTableBody.innerHTML = pendingMembers.map(m => {
            const disabilityText = (m.disabilityRatio || m.disabilityType)
                ? `${m.disabilityRatio ? '%' + m.disabilityRatio : ''}${m.disabilityRatio && m.disabilityType ? ' - ' : ''}${m.disabilityType || ''}`
                : '-';
            return `
            <tr>
                <td><strong>${m.fullName || '-'}</strong><br><small style="color: var(--text-muted);">${m.email || ''}</small></td>
                <td>${m.tcNo || '-'}</td>
                <td>${disabilityText}</td>
                <td>${m.phone || '-'}</td>
                <td>${m.education || m.city || '-'}</td>
                <td>
                    <button class="btn btn-success btn-sm btn-approve-member" data-email="${m.email}"><i class="fa-solid fa-check"></i> Onayla</button>
                    <button class="btn btn-danger btn-sm btn-reject-member" data-email="${m.email}"><i class="fa-solid fa-times"></i> Reddet</button>
                </td>
            </tr>
        `;
        }).join('');

        // Onaylama / Reddetme Olayları
        document.querySelectorAll(".btn-approve-member").forEach(btn => {
            btn.addEventListener("click", () => {
                const email = btn.getAttribute("data-email");
                const normTarget = String(email || "").trim().toLowerCase();
                const allMembers = JSON.parse(localStorage.getItem("members") || "[]");
                const memberIdx = allMembers.findIndex(m => m && String(m.email || "").trim().toLowerCase() === normTarget);
                
                if (memberIdx !== -1) {
                    allMembers[memberIdx].status = "approved";
                    localStorage.setItem("members", JSON.stringify(allMembers));
                    const delEmails = JSON.parse(localStorage.getItem("deleted_member_emails") || "[]")
                        .filter(e => String(e || "").trim().toLowerCase() !== normTarget);
                    localStorage.setItem("deleted_member_emails", JSON.stringify(delEmails));
                    if (typeof syncWithLocalServer === 'function') syncWithLocalServer(true);
                    alert("Üye başvurusu başarıyla onaylandı. Üye kendi belirlediği şifre ile telefondan ve bilgisayardan sisteme giriş yapabilir.");
                    renderAll();
                }
            });
        });

        document.querySelectorAll(".btn-reject-member").forEach(btn => {
            btn.addEventListener("click", () => {
                const email = btn.getAttribute("data-email");
                const normTarget = String(email || "").trim().toLowerCase();
                if (confirm("Bu başvuruyu reddetmek istediğinizden emin misiniz?")) {
                    const allMembers = JSON.parse(localStorage.getItem("members") || "[]");
                    const updatedMembers = allMembers.filter(m => m && String(m.email || "").trim().toLowerCase() !== normTarget);
                    localStorage.setItem("members", JSON.stringify(updatedMembers));
                    const delEmails = JSON.parse(localStorage.getItem("deleted_member_emails") || "[]");
                    if (!delEmails.includes(normTarget)) {
                        delEmails.push(normTarget);
                        localStorage.setItem("deleted_member_emails", JSON.stringify(delEmails));
                    }
                    if (typeof syncWithLocalServer === 'function') syncWithLocalServer(true);
                    renderAll();
                }
            });
        });
    };

    // 5.5. Onaylanmış Üyeleri Listeleme
    const renderMembers = () => {
        const membersTableBody = document.getElementById("membersTableBody");
        if (!membersTableBody) return;

        const members = JSON.parse(localStorage.getItem("members") || "[]");
        const approvedMembers = members.filter(m => m.status === "approved").slice().reverse();

        if (approvedMembers.length === 0) {
            membersTableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">Kayıtlı aktif üye bulunmamaktadır.</td></tr>`;
            return;
        }

        membersTableBody.innerHTML = approvedMembers.map(m => `
            <tr>
                <td><code style="background-color: var(--bg-color); padding: 2px 6px; border-radius: 4px; font-size: 0.82rem;">${m.memberNo || 'Atanmadı'}</code></td>
                <td><strong>${m.fullName || '-'}</strong></td>
                <td>${m.tcNo || '-'}</td>
                <td>${m.email || '-'}</td>
                <td>${m.phone || '-'}</td>
                <td>${m.city || '-'}</td>
                <td>
                    <button class="btn btn-danger btn-sm btn-delete-member" data-email="${m.email}"><i class="fa-solid fa-user-minus"></i> Üyeliği Sil</button>
                </td>
            </tr>
        `).join('');

        // Üye Silme Olayı
        document.querySelectorAll(".btn-delete-member").forEach(btn => {
            btn.addEventListener("click", () => {
                const email = btn.getAttribute("data-email");
                const normTarget = String(email || "").trim().toLowerCase();
                if (confirm("Bu üyeyi ve üyeliğini silmek istediğinizden emin misiniz?")) {
                    const allMembers = JSON.parse(localStorage.getItem("members") || "[]");
                    const updatedMembers = allMembers.filter(m => m && String(m.email || "").trim().toLowerCase() !== normTarget);
                    localStorage.setItem("members", JSON.stringify(updatedMembers));
                    const delEmails = JSON.parse(localStorage.getItem("deleted_member_emails") || "[]");
                    if (!delEmails.includes(normTarget)) {
                        delEmails.push(normTarget);
                        localStorage.setItem("deleted_member_emails", JSON.stringify(delEmails));
                    }
                    if (typeof syncWithLocalServer === 'function') syncWithLocalServer(true);
                    renderAll();
                }
            });
        });
    };

    // 6. Yorumları Listeleme ve Yönetme
    let currentCommentFilter = 'all';

    const renderComments = () => {
        const commentTableBody = document.getElementById("commentsTableBody");
        if (!commentTableBody) return;

        const comments = JSON.parse(localStorage.getItem("comments") || "[]");
        let filteredComments = comments;
        if (currentCommentFilter === "pending") {
            filteredComments = comments.filter(c => c.status === "pending");
        } else if (currentCommentFilter === "approved") {
            filteredComments = comments.filter(c => c.status === "approved");
        }

        // Filter button active state listener
        document.querySelectorAll("[data-comment-filter]").forEach(btn => {
            const filter = btn.getAttribute("data-comment-filter");
            if (filter === currentCommentFilter) {
                btn.classList.add("active");
                btn.style.backgroundColor = "var(--primary)";
                btn.style.color = "#ffffff";
            } else {
                btn.classList.remove("active");
                btn.style.backgroundColor = "transparent";
                btn.style.color = "var(--text-main)";
            }

            btn.onclick = () => {
                currentCommentFilter = filter;
                renderComments();
            };
        });

        if (filteredComments.length === 0) {
            commentTableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">Yorum bulunmamaktadır.</td></tr>`;
            return;
        }

        const announcements = JSON.parse(localStorage.getItem("announcements") || "[]");
        const sortedComments = [...filteredComments].reverse();

        commentTableBody.innerHTML = sortedComments.map(c => {
            const targetAnn = announcements.find(a =>
                a && (
                    a.id === c.targetId ||
                    (a.link && a.link.replace(/\.html$/i, '') === c.targetId)
                )
            );
            let targetTitle = "";
            let targetUrl = "";

            if (targetAnn) {
                targetTitle = targetAnn.title;
                targetUrl = targetAnn.link ? `../${targetAnn.link}` : `../haber-detay.html?id=${targetAnn.id}`;
            } else {
                targetTitle = String(c.targetId || '')
                    .replace('blog-', 'Blog: ')
                    .replace('haber-', 'Haber: ')
                    .replace('proje-', 'Proje: ')
                    .replace(/-/g, ' ');
                targetTitle = targetTitle.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                targetUrl = `../${c.targetId}.html`;
            }

            const statusBadge = c.status === "approved"
                ? `<span style="background: #d1e7dd; color: #0f5132; padding: 4px 8px; border-radius: 6px; font-size: 0.8rem; font-weight: 600;"><i class="fa-solid fa-circle-check"></i> Yayınlandı</span>`
                : `<span style="background: #fef3c7; color: #d97706; padding: 4px 8px; border-radius: 6px; font-size: 0.8rem; font-weight: 600;"><i class="fa-solid fa-clock"></i> Onay Bekliyor</span>`;

            const actionBtns = c.status === "approved"
                ? `<button class="btn btn-warning btn-sm btn-unapprove-comment" data-id="${c.id}" style="background: #f59e0b; color: white; border: none; padding: 5px 10px; font-size: 0.8rem; border-radius: 6px; margin-right: 4px;"><i class="fa-solid fa-eye-slash"></i> Gizle</button>`
                : `<button class="btn btn-success btn-sm btn-approve-comment" data-id="${c.id}" style="padding: 5px 10px; font-size: 0.8rem; border-radius: 6px; margin-right: 4px;"><i class="fa-solid fa-check"></i> Onayla</button>`;

            return `
                <tr>
                    <td><strong>${c.authorName}</strong><br><small style="color: var(--text-muted);">${c.authorEmail}</small></td>
                    <td><a href="${targetUrl}" target="_blank" style="color: var(--primary); font-weight: 600; text-decoration: underline;">${targetTitle}</a></td>
                    <td style="max-width: 250px; word-wrap: break-word;">"${c.content}"</td>
                    <td>${c.date}</td>
                    <td>${statusBadge}</td>
                    <td>
                        ${actionBtns}
                        <button class="btn btn-danger btn-sm btn-delete-comment" data-id="${c.id}" style="padding: 5px 10px; font-size: 0.8rem; border-radius: 6px;"><i class="fa-solid fa-trash"></i> Sil</button>
                    </td>
                </tr>
            `;
        }).join('');

        // Yorum Onay / Gizle / Sil Olayları
        document.querySelectorAll(".btn-approve-comment").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                const allComments = JSON.parse(localStorage.getItem("comments") || "[]");
                const commentIdx = allComments.findIndex(c => c.id === id);

                if (commentIdx !== -1) {
                    allComments[commentIdx].status = "approved";
                    allComments[commentIdx].moderatedByAdmin = true;
                    localStorage.setItem("comments", JSON.stringify(allComments));
                    if (typeof syncWithLocalServer === 'function') syncWithLocalServer(true);
                    renderAll();
                }
            });
        });

        document.querySelectorAll(".btn-unapprove-comment").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                const allComments = JSON.parse(localStorage.getItem("comments") || "[]");
                const commentIdx = allComments.findIndex(c => c.id === id);

                if (commentIdx !== -1) {
                    allComments[commentIdx].status = "pending";
                    allComments[commentIdx].moderatedByAdmin = true;
                    localStorage.setItem("comments", JSON.stringify(allComments));
                    if (typeof syncWithLocalServer === 'function') syncWithLocalServer(true);
                    renderAll();
                }
            });
        });

        document.querySelectorAll(".btn-delete-comment").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                if (confirm("Bu yorumu silmek istediğinizden emin misiniz?")) {
                    const allComments = JSON.parse(localStorage.getItem("comments") || "[]");
                    const updatedComments = allComments.filter(c => c.id !== id);
                    localStorage.setItem("comments", JSON.stringify(updatedComments));
                    const deletedCommIds = JSON.parse(localStorage.getItem("deleted_comment_ids") || "[]");
                    if (!deletedCommIds.includes(id)) {
                        deletedCommIds.push(id);
                        localStorage.setItem("deleted_comment_ids", JSON.stringify(deletedCommIds));
                    }
                    if (typeof syncWithLocalServer === 'function') syncWithLocalServer(true);
                    renderAll();
                }
            });
        });
    };

    // 7. Gelen Mesajları/Talebileri Listeleme
    const renderSuggestions = () => {
        const suggestionsTableBody = document.getElementById("suggestionsTableBody");
        if (!suggestionsTableBody) return;

        const suggestions = JSON.parse(localStorage.getItem("suggestions") || "[]");

        if (suggestions.length === 0) {
            suggestionsTableBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">Gelen öneri veya talep bulunmamaktadır.</td></tr>`;
            return;
        }

        // En yeniden en eskiye sırala
        const sortedSuggestions = [...suggestions].reverse();

        suggestionsTableBody.innerHTML = sortedSuggestions.map(s => `
            <tr>
                <td><strong>${s.authorName}</strong><br><small style="color: var(--text-muted);">${s.authorEmail}</small></td>
                <td><strong>${s.subject}</strong></td>
                <td>${s.message}</td>
                <td>${s.date}</td>
            </tr>
        `).join('');
    };

    // 8. Yeni Duyuru Ekleme ve Güncelleme
    const announcementForm = document.getElementById("publishAnnouncementForm");
    const editAnnIdInput = document.getElementById("editAnnId");
    const submitAnnBtn = document.getElementById("submitAnnBtn");
    const cancelEditAnnBtn = document.getElementById("cancelEditAnnBtn");
    const annFormTitle = document.querySelector("#announcementsTab h3");

    // Chrome'un uzun Base64 metinlerinde donmasını önleyen bellek içi görsel deposu
    const imageMemoryStore = new Map();
    const IMAGE_READY_LABEL = "[Görsel Yüklendi - Hazır]";

    const setImageInputValue = (id, val) => {
        const el = typeof id === "string" ? document.getElementById(id) : id;
        if (!el) return;
        const key = el.id;
        if (val && val.startsWith("data:")) {
            imageMemoryStore.set(key, val);
            el.value = IMAGE_READY_LABEL;
        } else {
            imageMemoryStore.delete(key);
            el.value = val || "";
        }
    };

    const getImageInputValue = (id) => {
        const el = typeof id === "string" ? document.getElementById(id) : id;
        if (!el) return "";
        const key = el.id;
        const typed = el.value.trim();
        if (typed === IMAGE_READY_LABEL && imageMemoryStore.has(key)) {
            return imageMemoryStore.get(key);
        }
        return typed;
    };

    const clearImageInputValue = (id) => {
        const el = typeof id === "string" ? document.getElementById(id) : id;
        if (!el) return;
        imageMemoryStore.delete(el.id);
        el.value = "";
    };

    const EXTRA_ANN_IMAGE_COUNT = 7;

    ["annImage", "annImage1", "annImage2", "annImage3", "annImage4", "annImage5", "annImage6", "annImage7", "sliderImage", "instaImage", "projImage"].forEach(inputId => {
        const el = document.getElementById(inputId);
        if (el) {
            el.addEventListener("input", () => {
                if (el.value.trim() !== IMAGE_READY_LABEL) {
                    imageMemoryStore.delete(inputId);
                }
            });
        }
    });

    if (announcementForm) {
        announcementForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const title = document.getElementById("annTitle").value.trim();
            const category = document.getElementById("annCategory").value;
            const image = getImageInputValue("annImage");
            const imagePosition = document.getElementById("annImagePosition").value;
            const extraImgData = {};
            for (let i = 1; i <= EXTRA_ANN_IMAGE_COUNT; i++) {
                extraImgData[`image${i}`] = getImageInputValue(`annImage${i}`);
                const posEl = document.getElementById(`annImage${i}Position`);
                extraImgData[`image${i}Position`] = posEl ? posEl.value : "gallery";
            }
            const content = document.getElementById("annContent").value.trim();
            const alertBox = document.getElementById("annSuccessAlert");
            const editId = editAnnIdInput ? editAnnIdInput.value : "";

            if (!title || !content) return;

            const prevAnnouncementsRaw = localStorage.getItem("announcements") || "[]";
            const announcements = JSON.parse(prevAnnouncementsRaw);

            if (editId) {
                // Güncelleme Modu
                const idx = announcements.findIndex(ann => ann.id === editId);
                if (idx === -1) {
                    alert("Güncellenmek istenen haber listede bulunamadı. Lütfen sayfayı yenileyip tekrar deneyin.");
                    return;
                }
                announcements[idx].title = title;
                announcements[idx].category = category;
                announcements[idx].image = image || "";
                announcements[idx].imagePosition = imagePosition || "top";
                for (let i = 1; i <= EXTRA_ANN_IMAGE_COUNT; i++) {
                    announcements[idx][`image${i}`] = extraImgData[`image${i}`] || "";
                    announcements[idx][`image${i}Position`] = extraImgData[`image${i}Position`] || "gallery";
                }
                announcements[idx].content = content;
                announcements[idx].updatedViaAdmin = true;

                try {
                    localStorage.setItem("announcements", JSON.stringify(announcements));
                } catch (quotaErr) {
                    console.error("LocalStorage kota hatası:", quotaErr);
                    localStorage.setItem("announcements", prevAnnouncementsRaw);
                    alert("Görsellerin toplam boyutu tarayıcı hafıza sınırını aştı! Lütfen daha az görsel ekleyin, ImgBB API anahtarı tanımlayın veya Yönetim Panelini Yonetim-Panelini-Ac.bat üzerinden çalıştırın.");
                    return;
                }

                // Slider'da karşılığı varsa güncelle, daha önce silinmiş/düşmüşse yeniden slider'a ekle
                const slugId = editId.replace(/^ann-/, "");
                const candidateSlideIds = new Set(["slide-" + editId, "slide-" + slugId]);
                const deletedSlideIds = JSON.parse(localStorage.getItem("deleted_slide_ids") || "[]");
                const cleanedDeletedSlides = deletedSlideIds.filter(sid => !candidateSlideIds.has(sid));
                if (cleanedDeletedSlides.length !== deletedSlideIds.length) {
                    try {
                        localStorage.setItem("deleted_slide_ids", JSON.stringify(cleanedDeletedSlides));
                    } catch (_) {}
                }

                const allSlides = JSON.parse(localStorage.getItem("slider_items") || "[]");
                const slideIdx = allSlides.findIndex(s =>
                    s.id === "slide-" + editId ||
                    s.id === "slide-" + slugId ||
                    (s.link && s.link.includes(editId)) ||
                    (announcements[idx].link && s.link === announcements[idx].link)
                );
                if (slideIdx !== -1) {
                    allSlides[slideIdx].title = title;
                    allSlides[slideIdx].category = category;
                    allSlides[slideIdx].content = content;
                    if (image) allSlides[slideIdx].image = image;
                } else {
                    allSlides.unshift({
                        id: "slide-" + slugId,
                        title: title,
                        category: category,
                        link: announcements[idx].link || `haber-detay.html?id=${editId}`,
                        image: image || announcements[idx].image || "cover-kamp-istisare-toplantisi.webp",
                        content: content,
                        date: announcements[idx].date || new Date().toISOString().split('T')[0]
                    });
                }
                try {
                    localStorage.setItem("slider_items", JSON.stringify(allSlides));
                } catch (_) {}

                if (typeof syncWithLocalServer === 'function') {
                    await syncWithLocalServer(true);
                }
                
                alertBox.innerHTML = '<i class="fa-solid fa-circle-check"></i> Haber / Duyuru başarıyla güncellendi!';
                resetAnnForm();
            } else {
                // Yeni Kayıt Modu
                const newAnn = {
                    id: "ann-" + Date.now(),
                    title: title,
                    category: category,
                    content: content,
                    image: image || "",
                    imagePosition: imagePosition || "top",
                    ...extraImgData,
                    updatedViaAdmin: true,
                    date: new Date().toISOString().split('T')[0]
                };
                announcements.unshift(newAnn); // En üste ekle
                try {
                    localStorage.setItem("announcements", JSON.stringify(announcements));
                } catch (quotaErr) {
                    console.error("LocalStorage kota hatası:", quotaErr);
                    localStorage.setItem("announcements", prevAnnouncementsRaw);
                    alert("Görsellerin toplam boyutu tarayıcı hafıza sınırını aştı! Lütfen daha az görsel ekleyin, ImgBB API anahtarı tanımlayın veya Yönetim Panelini Yonetim-Panelini-Ac.bat üzerinden çalıştırın.");
                    return;
                }

                // Yeni haberi otomatik olarak Anasayfa Manşet Slider'ın da en üstüne ekle
                const allSlides = JSON.parse(localStorage.getItem("slider_items") || "[]");
                allSlides.unshift({
                    id: "slide-" + newAnn.id,
                    title: title,
                    category: category,
                    link: `haber-detay.html?id=${newAnn.id}`,
                    image: image || "cover-kamp-istisare-toplantisi.webp",
                    content: content,
                    date: newAnn.date
                });
                try {
                    localStorage.setItem("slider_items", JSON.stringify(allSlides));
                } catch (_) {}

                if (typeof syncWithLocalServer === 'function') {
                    await syncWithLocalServer(true);
                }
                
                alertBox.innerHTML = '<i class="fa-solid fa-circle-check"></i> Haber / Duyuru başarıyla yayınlandı!';
                announcementForm.reset();
                resetAnnForm(); // Ek resim önizlemelerini de siler
            }

            alertBox.style.display = "block";
            setTimeout(() => {
                alertBox.style.display = "none";
            }, 3000);

            renderAll();
        });
    }

    const resetAnnForm = () => {
        if (announcementForm) announcementForm.reset();
        if (editAnnIdInput) editAnnIdInput.value = "";
        if (submitAnnBtn) submitAnnBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Yayınla';
        if (cancelEditAnnBtn) cancelEditAnnBtn.style.display = "none";
        if (annFormTitle) annFormTitle.innerHTML = '<i class="fa-solid fa-bullhorn" style="color: var(--secondary);"></i> Yeni Haber / Duyuru Yayınla';
        
        // Ana resim önizleme sıfırla
        clearImageInputValue("annImage");
        const previewContainer = document.getElementById("annImagePreviewContainer");
        if (previewContainer) previewContainer.style.display = "none";
        const previewImg = document.getElementById("annImagePreview");
        if (previewImg) previewImg.src = "";
        const imagePosSelect = document.getElementById("annImagePosition");
        if (imagePosSelect) imagePosSelect.value = "top";

        // Ek resim önizleme sıfırla
        for (let i = 1; i <= EXTRA_ANN_IMAGE_COUNT; i++) {
            const extraContainer = document.getElementById(`annImage${i}PreviewContainer`);
            if (extraContainer) extraContainer.style.display = "none";
            const extraImg = document.getElementById(`annImage${i}Preview`);
            if (extraImg) extraImg.src = "";
            clearImageInputValue(`annImage${i}`);
            const extraFileInput = document.getElementById(`annImage${i}File`);
            if (extraFileInput) extraFileInput.value = "";
            const extraPosSelect = document.getElementById(`annImage${i}Position`);
            if (extraPosSelect) extraPosSelect.value = "gallery";
        }
    };

    if (cancelEditAnnBtn) {
        cancelEditAnnBtn.addEventListener("click", () => {
            resetAnnForm();
        });
    }

    // Duyuruları Listeleme ve Silme (Yönetim Paneli İçin)
    const renderAnnouncementsList = () => {
        const tableBody = document.getElementById("announcementsTableBody");
        if (!tableBody) return;

        const announcements = JSON.parse(localStorage.getItem("announcements") || "[]");

        if (announcements.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">Yayınlanmış haber veya duyuru bulunmamaktadır.</td></tr>`;
            return;
        }

        const resolveAdminImgPath = (img) => {
            if (!img) return "";
            if (img.startsWith("data:") || img.startsWith("http://") || img.startsWith("https://") || img.startsWith("../")) {
                return img;
            }
            return "../" + img;
        };

        tableBody.innerHTML = announcements.map(ann => `
            <tr>
                <td><strong>${ann.title}</strong></td>
                <td><span class="badge badge-approved" style="background-color: rgba(0, 92, 230, 0.1); color: var(--primary);">${ann.category || 'Kurumsal'}</span></td>
                <td>${ann.date}</td>
                <td>${ann.image ? `<img src="${resolveAdminImgPath(ann.image)}" style="height: 40px; max-width: 80px; object-fit: cover; border-radius: 4px;" alt="Görsel">` : '<span style="color: var(--text-muted); font-size: 0.85rem;">Görsel Yok</span>'}</td>
                <td>
                    <button class="btn btn-warning btn-sm btn-edit-announcement" data-id="${ann.id}" style="background-color: #f59e0b; color: white;"><i class="fa-solid fa-edit"></i> Düzenle</button>
                    <button class="btn btn-danger btn-sm btn-delete-announcement" data-id="${ann.id}"><i class="fa-solid fa-trash"></i> Sil</button>
                </td>
            </tr>
        `).join('');

        // Duyuru Silme Olayı
        document.querySelectorAll(".btn-delete-announcement").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                if (confirm("Bu duyuruyu silmek istediğinizden emin misiniz?")) {
                    const allAnnouncements = JSON.parse(localStorage.getItem("announcements") || "[]");
                    const deletedAnn = allAnnouncements.find(ann => ann.id === id);
                    const updatedAnnouncements = allAnnouncements.filter(ann => ann.id !== id);
                    localStorage.setItem("announcements", JSON.stringify(updatedAnnouncements));

                    // Silinen duyuru ID'sini kaydet (sayfa yenilenince varsayılandan geri gelmemesi için)
                    const deletedAnnIds = JSON.parse(localStorage.getItem("deleted_announcement_ids") || "[]");
                    if (!deletedAnnIds.includes(id)) {
                        deletedAnnIds.push(id);
                        localStorage.setItem("deleted_announcement_ids", JSON.stringify(deletedAnnIds));
                    }

                    // İlgili slayt varsa onu da sil ve silinen slaytlara kaydet
                    const allSlides = JSON.parse(localStorage.getItem("slider_items") || "[]");
                    const deletedSlideIds = JSON.parse(localStorage.getItem("deleted_slide_ids") || "[]");
                    const updatedSlides = allSlides.filter(s => {
                        const isMatchingSlide =
                            s.id === "slide-" + id ||
                            (s.link && s.link.includes(id)) ||
                            (deletedAnn && s.title === deletedAnn.title) ||
                            (deletedAnn && deletedAnn.link && s.link === deletedAnn.link);
                        if (isMatchingSlide && !deletedSlideIds.includes(s.id)) {
                            deletedSlideIds.push(s.id);
                        }
                        return !isMatchingSlide;
                    });
                    localStorage.setItem("deleted_slide_ids", JSON.stringify(deletedSlideIds));
                    localStorage.setItem("slider_items", JSON.stringify(updatedSlides));

                    if (typeof syncWithLocalServer === 'function') syncWithLocalServer(true);
                    // Düzenlenen duyuru silinirse formu sıfırla
                    if (editAnnIdInput && editAnnIdInput.value === id) {
                        resetAnnForm();
                    }
                    renderAll();
                }
            });
        });

        // Duyuru Düzenleme Olayı
        document.querySelectorAll(".btn-edit-announcement").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                const allAnnouncements = JSON.parse(localStorage.getItem("announcements") || "[]");
                const ann = allAnnouncements.find(a => a.id === id);

                if (ann) {
                    document.getElementById("annTitle").value = ann.title;
                    document.getElementById("annCategory").value = ann.category || "Kurumsal";
                    setImageInputValue("annImage", ann.image || "");
                    document.getElementById("annImagePosition").value = ann.imagePosition || "top";
                    for (let i = 1; i <= EXTRA_ANN_IMAGE_COUNT; i++) {
                        setImageInputValue(`annImage${i}`, ann[`image${i}`] || "");
                        const posEl = document.getElementById(`annImage${i}Position`);
                        if (posEl) posEl.value = ann[`image${i}Position`] || "gallery";
                    }
                    document.getElementById("annContent").value = ann.content;
                    if (editAnnIdInput) editAnnIdInput.value = ann.id;

                    const previewContainer = document.getElementById("annImagePreviewContainer");
                    const previewImg = document.getElementById("annImagePreview");
                    if (ann.image) {
                        if (previewImg) previewImg.src = resolveAdminImgPath(ann.image);
                        if (previewContainer) previewContainer.style.display = "block";
                    } else {
                        if (previewContainer) previewContainer.style.display = "none";
                    }

                    // Ek resimler için önizlemeler
                    for (let i = 1; i <= EXTRA_ANN_IMAGE_COUNT; i++) {
                        const extraContainer = document.getElementById(`annImage${i}PreviewContainer`);
                        const extraImg = document.getElementById(`annImage${i}Preview`);
                        const val = ann[`image${i}`];
                        if (val) {
                            if (extraImg) extraImg.src = resolveAdminImgPath(val);
                            if (extraContainer) extraContainer.style.display = "block";
                        } else {
                            if (extraContainer) extraContainer.style.display = "none";
                        }
                    }

                    if (submitAnnBtn) submitAnnBtn.innerHTML = '<i class="fa-solid fa-save"></i> Değişiklikleri Kaydet';
                    if (cancelEditAnnBtn) cancelEditAnnBtn.style.display = "inline-flex";
                    if (annFormTitle) annFormTitle.innerHTML = '<i class="fa-solid fa-edit" style="color: var(--secondary);"></i> Haberi / Duyuruyu Düzenle';

                    // Form alanına yumuşak geçiş yap
                    document.getElementById("publishAnnouncementForm").scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    };

    // Ortak Yenileme Fonksiyonu (Yalnızca arayüzü çizer; açılışta sunucuyu eski veriyle ezmez)
    const renderAll = () => {
        updateStats();
        renderApplications();
        renderMembers();
        renderComments();
        renderSuggestions();
        renderAnnouncementsList();
        renderSliderItems();
        renderInstagramItems();
    };

    // === SLIDER YÖNETİMİ BAŞLANGIÇ ===
    const renderSliderItems = () => {
        const tableBody = document.getElementById("sliderTableBody");
        if (!tableBody) return;

        const slides = JSON.parse(localStorage.getItem("slider_items") || "[]");

        if (slides.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">Eklenmiş slider slaytı bulunmamaktadır.</td></tr>`;
            return;
        }

        tableBody.innerHTML = slides.map(slide => `
            <tr>
                <td><img src="${slide.image.startsWith('data:') ? slide.image : (slide.image.startsWith('../') ? slide.image : '../' + slide.image)}" style="height: 50px; width: 88px; object-fit: cover; border-radius: 4px; border: 1px solid var(--border-color);" alt="Slide"></td>
                <td><strong>${slide.title}</strong><br><small style="color: var(--text-muted);">${slide.content.substring(0, 80)}...</small></td>
                <td><span class="badge badge-approved" style="background-color: rgba(0, 92, 230, 0.1); color: var(--primary);">${slide.category}</span></td>
                <td><code style="font-size: 0.8rem; background: var(--bg-color); padding: 2px 6px; border-radius: 4px;">${slide.link || 'Yönlendirme Yok'}</code></td>
                <td>
                    <button class="btn btn-warning btn-sm btn-edit-slider" data-id="${slide.id}" style="background-color: #f59e0b; color: white;"><i class="fa-solid fa-edit"></i> Düzenle</button>
                    <button class="btn btn-danger btn-sm btn-delete-slider" data-id="${slide.id}"><i class="fa-solid fa-trash"></i> Sil</button>
                </td>
            </tr>
        `).join('');

        // Slider Silme Olayı
        document.querySelectorAll(".btn-delete-slider").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                if (confirm("Bu slaytı silmek istediğinizden emin misiniz?")) {
                    const allSlides = JSON.parse(localStorage.getItem("slider_items") || "[]");
                    const updatedSlides = allSlides.filter(s => s.id !== id);
                    localStorage.setItem("slider_items", JSON.stringify(updatedSlides));

                    const deletedSlideIds = JSON.parse(localStorage.getItem("deleted_slide_ids") || "[]");
                    if (!deletedSlideIds.includes(id)) {
                        deletedSlideIds.push(id);
                        localStorage.setItem("deleted_slide_ids", JSON.stringify(deletedSlideIds));
                    }
                    if (typeof syncWithLocalServer === 'function') syncWithLocalServer(true);
                    if (document.getElementById("editSliderId").value === id) {
                        resetSliderForm();
                    }
                    renderAll();
                }
            });
        });

        // Slider Düzenleme Olayı
        document.querySelectorAll(".btn-edit-slider").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                const allSlides = JSON.parse(localStorage.getItem("slider_items") || "[]");
                const slide = allSlides.find(s => s.id === id);

                if (slide) {
                    document.getElementById("sliderTitle").value = slide.title;
                    document.getElementById("sliderCategory").value = slide.category;
                    document.getElementById("sliderLink").value = slide.link || "";
                    setImageInputValue("sliderImage", slide.image);
                    document.getElementById("sliderDesc").value = slide.content;
                    document.getElementById("editSliderId").value = slide.id;

                    const previewContainer = document.getElementById("sliderImagePreviewContainer");
                    const previewImg = document.getElementById("sliderImagePreview");
                    if (slide.image) {
                        previewImg.src = slide.image.startsWith('data:') ? slide.image : (slide.image.startsWith('../') ? slide.image : '../' + slide.image);
                        previewContainer.style.display = "block";
                    } else {
                        previewContainer.style.display = "none";
                    }

                    document.getElementById("submitSliderBtn").innerHTML = '<i class="fa-solid fa-save"></i> Değişiklikleri Kaydet';
                    document.getElementById("cancelEditSliderBtn").style.display = "inline-flex";

                    document.getElementById("addSliderForm").scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    };

    const addSliderForm = document.getElementById("addSliderForm");
    const cancelEditSliderBtn = document.getElementById("cancelEditSliderBtn");

    if (addSliderForm) {
        addSliderForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const title = document.getElementById("sliderTitle").value.trim();
            const category = document.getElementById("sliderCategory").value.trim();
            const link = document.getElementById("sliderLink").value.trim();
            const image = getImageInputValue("sliderImage");
            const content = document.getElementById("sliderDesc").value.trim();
            const editId = document.getElementById("editSliderId").value;
            const successAlert = document.getElementById("sliderSuccessAlert");

            if (!title || !content || !image) return;

            const slides = JSON.parse(localStorage.getItem("slider_items") || "[]");

            if (editId) {
                const idx = slides.findIndex(s => s.id === editId);
                if (idx !== -1) {
                    slides[idx].title = title;
                    slides[idx].category = category;
                    slides[idx].link = link;
                    slides[idx].image = image;
                    slides[idx].content = content;
                    localStorage.setItem("slider_items", JSON.stringify(slides));
                    if (typeof syncWithLocalServer === 'function') syncWithLocalServer(true);
                    resetSliderForm();
                }
            } else {
                const newSlide = {
                    id: "slide-" + Date.now(),
                    title: title,
                    category: category,
                    link: link,
                    image: image,
                    content: content,
                    date: new Date().toISOString().split('T')[0]
                };
                slides.unshift(newSlide);
                localStorage.setItem("slider_items", JSON.stringify(slides));
                if (typeof syncWithLocalServer === 'function') syncWithLocalServer(true);
                addSliderForm.reset();
                resetSliderForm();
            }

            if (successAlert) {
                successAlert.style.display = "block";
                setTimeout(() => {
                    successAlert.style.display = "none";
                }, 3000);
            }

            renderAll();
        });
    }

    const resetSliderForm = () => {
        if (addSliderForm) addSliderForm.reset();
        clearImageInputValue("sliderImage");
        document.getElementById("editSliderId").value = "";
        document.getElementById("submitSliderBtn").innerHTML = '<i class="fa-solid fa-plus"></i> Slaytı Ekle';
        if (cancelEditSliderBtn) cancelEditSliderBtn.style.display = "none";
        
        const previewContainer = document.getElementById("sliderImagePreviewContainer");
        if (previewContainer) previewContainer.style.display = "none";
        const previewImg = document.getElementById("sliderImagePreview");
        if (previewImg) previewImg.src = "";
    };

    if (cancelEditSliderBtn) {
        cancelEditSliderBtn.addEventListener("click", () => {
            resetSliderForm();
        });
    }
    // === SLIDER YÖNETİMİ BİTİŞ ===

    // === INSTAGRAM YÖNETİMİ BAŞLANGIÇ ===
    const renderInstagramItems = () => {
        const tableBody = document.getElementById("instagramTableBody");
        if (!tableBody) return;

        const posts = JSON.parse(localStorage.getItem("instagram_posts") || "[]");

        if (posts.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">Eklenmiş Instagram paylaşımı bulunmamaktadır.</td></tr>`;
            return;
        }

        tableBody.innerHTML = posts.map(post => `
            <tr>
                <td><img src="${post.image.startsWith('data:') ? post.image : (post.image.startsWith('../') ? post.image : '../' + post.image)}" style="height: 70px; width: 44px; object-fit: cover; border-radius: 4px; border: 1px solid var(--border-color);" alt="Instagram"></td>
                <td><strong>${post.title}</strong></td>
                <td><span class="badge badge-approved" style="background-color: rgba(225, 48, 108, 0.1); color: #e1306c;">${post.username || '@koprusu.gonul'}</span></td>
                <td><a href="${post.link}" target="_blank" style="font-size: 0.8rem; word-break: break-all; color: var(--primary); text-decoration: underline;">Linke Git</a></td>
                <td>
                    <button class="btn btn-warning btn-sm btn-edit-insta" data-id="${post.id}" style="background-color: #f59e0b; color: white;"><i class="fa-solid fa-edit"></i> Düzenle</button>
                    <button class="btn btn-danger btn-sm btn-delete-insta" data-id="${post.id}" style="background-color: #ef4444; color: white;"><i class="fa-solid fa-trash"></i> Sil</button>
                </td>
            </tr>
        `).join('');

        // Instagram Silme Olayı
        document.querySelectorAll(".btn-delete-insta").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                if (confirm("Bu Instagram paylaşımını silmek istediğinizden emin misiniz?")) {
                    const allPosts = JSON.parse(localStorage.getItem("instagram_posts") || "[]");
                    const updatedPosts = allPosts.filter(p => p.id !== id);
                    localStorage.setItem("instagram_posts", JSON.stringify(updatedPosts));
                    if (typeof syncWithLocalServer === 'function') syncWithLocalServer(true);
                    if (document.getElementById("editInstagramId").value === id) {
                        resetInstagramForm();
                    }
                    renderAll();
                }
            });
        });

        // Instagram Düzenleme Olayı
        document.querySelectorAll(".btn-edit-insta").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                const allPosts = JSON.parse(localStorage.getItem("instagram_posts") || "[]");
                const post = allPosts.find(p => p.id === id);

                if (post) {
                    document.getElementById("instaTitle").value = post.title;
                    document.getElementById("instaLink").value = post.link;
                    document.getElementById("instaUsername").value = post.username || "@koprusu.gonul";
                    setImageInputValue("instaImage", post.image);
                    document.getElementById("editInstagramId").value = post.id;

                    const previewContainer = document.getElementById("instaImagePreviewContainer");
                    const previewImg = document.getElementById("instaImagePreview");
                    if (post.image) {
                        previewImg.src = post.image.startsWith('data:') ? post.image : (post.image.startsWith('../') ? post.image : '../' + post.image);
                        previewContainer.style.display = "block";
                    } else {
                        previewContainer.style.display = "none";
                    }

                    document.getElementById("submitInstaBtn").innerHTML = '<i class="fa-solid fa-save"></i> Değişiklikleri Kaydet';
                    document.getElementById("cancelEditInstaBtn").style.display = "inline-flex";

                    document.getElementById("addInstagramForm").scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    };

    const addInstagramForm = document.getElementById("addInstagramForm");
    const cancelEditInstaBtn = document.getElementById("cancelEditInstaBtn");

    if (addInstagramForm) {
        addInstagramForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const title = document.getElementById("instaTitle").value.trim();
            const link = document.getElementById("instaLink").value.trim();
            const username = document.getElementById("instaUsername").value.trim();
            const image = getImageInputValue("instaImage");
            const editId = document.getElementById("editInstagramId").value;
            const successAlert = document.getElementById("instagramSuccessAlert");

            if (!title || !link || !image) return;

            const posts = JSON.parse(localStorage.getItem("instagram_posts") || "[]");

            if (editId) {
                const idx = posts.findIndex(p => p.id === editId);
                if (idx !== -1) {
                    posts[idx].title = title;
                    posts[idx].link = link;
                    posts[idx].username = username;
                    posts[idx].image = image;
                    localStorage.setItem("instagram_posts", JSON.stringify(posts));
                    if (typeof syncWithLocalServer === 'function') syncWithLocalServer(true);
                    resetInstagramForm();
                }
            } else {
                if (posts.length >= 10) {
                    alert("En fazla 10 adet Instagram paylaşımı ekleyebilirsiniz. Lütfen yenisini eklemek için eskilerden birini siliniz.");
                    return;
                }
                const newPost = {
                    id: "insta-" + Date.now(),
                    title: title,
                    link: link,
                    username: username,
                    image: image
                };
                posts.unshift(newPost);
                localStorage.setItem("instagram_posts", JSON.stringify(posts));
                if (typeof syncWithLocalServer === 'function') syncWithLocalServer(true);
                addInstagramForm.reset();
                resetInstagramForm();
            }

            if (successAlert) {
                successAlert.style.display = "block";
                setTimeout(() => {
                    successAlert.style.display = "none";
                }, 3000);
            }

            renderAll();
        });
    }

    const resetInstagramForm = () => {
        if (addInstagramForm) {
            addInstagramForm.reset();
            document.getElementById("instaUsername").value = "@koprusu.gonul";
        }
        clearImageInputValue("instaImage");
        document.getElementById("editInstagramId").value = "";
        document.getElementById("submitInstaBtn").innerHTML = '<i class="fa-solid fa-plus"></i> Paylaşım Ekle';
        if (cancelEditInstaBtn) cancelEditInstaBtn.style.display = "none";
        
        const previewContainer = document.getElementById("instaImagePreviewContainer");
        if (previewContainer) previewContainer.style.display = "none";
        const previewImg = document.getElementById("instaImagePreview");
        if (previewImg) previewImg.src = "";
    };

    if (cancelEditInstaBtn) {
        cancelEditInstaBtn.addEventListener("click", () => {
            resetInstagramForm();
        });
    }
    // === INSTAGRAM YÖNETİMİ BİTİŞ ===

    renderAll();

    // Tablar arası otomatik veri senkronizasyonu (Gelen kutusu, yorum onayları vb. için)
    window.addEventListener("storage", (e) => {
        if (e.key === "suggestions" || e.key === "comments" || e.key === "members" || e.key === "announcements") {
            renderAll();
        }
    });

    // 9. Gece/Gündüz Modu Senkronu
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
        
        const savedDarkMode = localStorage.getItem("dark-mode");
        if (savedDarkMode === "true") {
            document.body.classList.add("dark-mode");
            const icon = themeBtn.querySelector("i");
            if (icon) icon.className = "fa-solid fa-sun";
        }
    }

    // 10. Çıkış Olayı
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            localStorage.removeItem("dernek_session");
            window.location.href = "../index.html";
        });
    }

    // Sidebar Şifre Değiştir Butonu Olayı
    const sidebarPasswordChangeBtn = document.getElementById("sidebarPasswordChangeBtn");
    if (sidebarPasswordChangeBtn) {
        sidebarPasswordChangeBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const settingsTabBtn = document.querySelector('.tab-btn[data-tab="settings"]');
            if (settingsTabBtn) {
                settingsTabBtn.click();
            }
        });
    }

    // 11. Proje Ekleme Formu Dinleyicisi
    const addProjectForm = document.getElementById("addProjectForm");
    if (addProjectForm) {
        addProjectForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const title = document.getElementById("projTitle").value.trim();
            const category = document.getElementById("projCategory").value;
            const status = document.getElementById("projStatus").value;
            const image = getImageInputValue("projImage");
            const description = document.getElementById("projDesc").value.trim();
            const alertBox = document.getElementById("projSuccessAlert");

            if (!title || !description) return;

            const categoryNames = {
                "accessibility": "Erişilebilirlik",
                "education": "Eğitim & Kariyer",
                "social": "Sosyal & Spor"
            };

            const projects = JSON.parse(localStorage.getItem("projects") || "[]");
            const newProj = {
                id: "proj-" + Date.now(),
                title: title,
                category: category,
                categoryName: categoryNames[category] || "Erişilebilirlik",
                status: status,
                image: image || "../project_disabled_transport.webp",
                description: description
            };

            projects.push(newProj);
            localStorage.setItem("projects", JSON.stringify(projects));

            // Sunucuya sessizce kaydet
            if (typeof syncWithLocalServer === 'function') {
                syncWithLocalServer(true);
            }

            // Form Sıfırla
            addProjectForm.reset();
            clearImageInputValue("projImage");
            const projPreviewContainer = document.getElementById("projImagePreviewContainer");
            if (projPreviewContainer) projPreviewContainer.style.display = "none";
            const projPreviewImg = document.getElementById("projImagePreview");
            if (projPreviewImg) projPreviewImg.src = "";
            
            // Başarı Mesajı Göster
            if (alertBox) {
                alertBox.style.display = "block";
                setTimeout(() => {
                    alertBox.style.display = "none";
                }, 4000);
            }
        });
    }

    // 12. Şifre Değiştirme Formu Dinleyicisi
    const changePasswordForm = document.getElementById("changePasswordForm");
    if (changePasswordForm) {
        changePasswordForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const currentPassword = document.getElementById("currentPassword").value;
            const newPassword = document.getElementById("newPassword").value;
            const newPasswordConfirm = document.getElementById("newPasswordConfirm").value;
            
            const successAlert = document.getElementById("settingsSuccessAlert");
            const errorAlert = document.getElementById("settingsErrorAlert");
            
            if (successAlert) successAlert.style.display = "none";
            if (errorAlert) errorAlert.style.display = "none";
            
            const storedAdminPassword = localStorage.getItem("admin_password") || "admin123";
            
            if (currentPassword !== storedAdminPassword) {
                if (errorAlert) {
                    errorAlert.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Hata: Mevcut şifreniz yanlış!';
                    errorAlert.style.display = "block";
                }
                return;
            }
            
            if (newPassword !== newPasswordConfirm) {
                if (errorAlert) {
                    errorAlert.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Hata: Yeni şifreler eşleşmiyor!';
                    errorAlert.style.display = "block";
                }
                return;
            }
            
            if (newPassword.length < 6) {
                if (errorAlert) {
                    errorAlert.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Hata: Yeni şifre en az 6 karakter olmalıdır!';
                    errorAlert.style.display = "block";
                }
                return;
            }
            
            localStorage.setItem("admin_password", newPassword);
            changePasswordForm.reset();
            
            // Sunucuya sessizce kaydet
            if (typeof syncWithLocalServer === 'function') {
                syncWithLocalServer(true);
            }
            
            if (successAlert) {
                successAlert.style.display = "block";
                setTimeout(() => {
                    successAlert.style.display = "none";
                }, 4000);
            }
        });
    }

    // Göz At & Görsel Kırpma (Cropper.js) Katmanı
    let activeCropper = null;
    const cropperModal = document.getElementById("cropperModal");
    const cropperImage = document.getElementById("cropperImage");
    const cropperAspectRatioSelect = document.getElementById("cropperAspectRatio");

    // Close modal function
    const closeCropperModal = () => {
        if (cropperModal) cropperModal.style.display = "none";
        if (activeCropper) {
            activeCropper.destroy();
            activeCropper = null;
        }
    };

    // Modal kapatma dinleyicileri
    document.getElementById("closeCropperModalBtn")?.addEventListener("click", closeCropperModal);
    document.getElementById("cropperCancelBtn")?.addEventListener("click", closeCropperModal);

    // Yakınlaştır / Uzaklaştır / Döndür butonları
    document.getElementById("cropperZoomInBtn")?.addEventListener("click", () => activeCropper?.zoom(0.15));
    document.getElementById("cropperZoomOutBtn")?.addEventListener("click", () => activeCropper?.zoom(-0.15));
    document.getElementById("cropperRotateBtn")?.addEventListener("click", () => activeCropper?.rotate(45));

    // En-Boy oranı değiştirici
    cropperAspectRatioSelect?.addEventListener("change", (e) => {
        if (activeCropper) {
            const val = parseFloat(e.target.value);
            activeCropper.setAspectRatio(isNaN(val) ? NaN : val);
        }
    });

    // Herhangi bir görseli (Base64 veya URL) Cropper Modalında Açma Fonksiyonu
    const openCropperWithImage = (imgSrc, defaultRatio, onSaveCallback) => {
        if (!cropperModal || !cropperImage) return;
        cropperImage.src = imgSrc;
        cropperModal.style.display = "flex";

        if (cropperAspectRatioSelect) {
            cropperAspectRatioSelect.value = isNaN(defaultRatio) ? "NaN" : String(defaultRatio);
        }

        if (activeCropper) activeCropper.destroy();

        activeCropper = new Cropper(cropperImage, {
            aspectRatio: defaultRatio,
            viewMode: 1,
            background: false,
            autoCropArea: 1,
            responsive: true
        });

        const saveBtn = document.getElementById("cropperSaveBtn");
        const newSaveBtn = saveBtn.cloneNode(true);
        saveBtn.parentNode.replaceChild(newSaveBtn, saveBtn);

        newSaveBtn.addEventListener("click", async () => {
            if (activeCropper) {
                const userApiKey = localStorage.getItem("imgbb_api_key");
                const hasImgbb = !!(userApiKey && userApiKey.trim() !== "");
                const cropWidth = hasImgbb ? 1920 : 1200;
                const cropHeight = hasImgbb ? 1440 : 1200;

                const croppedCanvas = activeCropper.getCroppedCanvas({
                    maxWidth: cropWidth,
                    maxHeight: cropHeight,
                    imageSmoothingEnabled: true,
                    imageSmoothingQuality: 'high'
                });

                if (croppedCanvas) {
                    const originalBtnText = newSaveBtn.innerHTML;
                    newSaveBtn.disabled = true;
                    newSaveBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin" style="margin-right: 8px;"></i> Görsel Hazırlanıyor...`;

                    try {
                        // 1. Önce yerel Node.js (server.js) veya PHP (api.php) sunucusuna gerçek dosya olarak yüklemeyi dene (localStorage 5MB sınırına takılmaz)
                        if (window.location.protocol.startsWith("http")) {
                            const serverDataUrl = croppedCanvas.toDataURL('image/jpeg', 0.82);
                            try {
                                const nodeUploadRes = await fetch("../api/upload-image", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ image: serverDataUrl, prefix: "haber" })
                                });
                                if (nodeUploadRes.ok && (nodeUploadRes.headers.get("content-type") || "").includes("application/json")) {
                                    const nodeJson = await nodeUploadRes.json();
                                    if (nodeJson && nodeJson.success && nodeJson.url) {
                                        newSaveBtn.disabled = false;
                                        newSaveBtn.innerHTML = originalBtnText;
                                        onSaveCallback(nodeJson.url);
                                        closeCropperModal();
                                        return;
                                    }
                                }
                            } catch (_) {}

                            try {
                                const phpUploadRes = await fetch("../api.php?action=upload_image", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ image: serverDataUrl, prefix: "haber" })
                                });
                                if (phpUploadRes.ok && (phpUploadRes.headers.get("content-type") || "").includes("application/json")) {
                                    const phpJson = await phpUploadRes.json();
                                    if (phpJson && phpJson.success && phpJson.url) {
                                        newSaveBtn.disabled = false;
                                        newSaveBtn.innerHTML = originalBtnText;
                                        onSaveCallback(phpJson.url);
                                        closeCropperModal();
                                        return;
                                    }
                                }
                            } catch (_) {}
                        }

                        // 2. ImgBB tanımlıysa buluta yükle
                        if (hasImgbb) {
                            const hdDataUrl = croppedCanvas.toDataURL('image/jpeg', 0.85);
                            const uploadedUrl = await uploadImageToImgBB(hdDataUrl);
                            if (uploadedUrl) {
                                newSaveBtn.disabled = false;
                                newSaveBtn.innerHTML = originalBtnText;
                                onSaveCallback(uploadedUrl);
                                closeCropperModal();
                                return;
                            }
                        }

                        // 3. Yedek: Optimize edilmiş hafif JPEG Base64 (7 adet ek görsel bile 5MB sınırını aşmaz)
                        const compactCanvas = activeCropper.getCroppedCanvas({
                            maxWidth: 720,
                            maxHeight: 720,
                            imageSmoothingEnabled: true,
                            imageSmoothingQuality: 'high'
                        });
                        const compactDataUrl = (compactCanvas || croppedCanvas).toDataURL('image/jpeg', 0.60);
                        newSaveBtn.disabled = false;
                        newSaveBtn.innerHTML = originalBtnText;
                        onSaveCallback(compactDataUrl);
                        closeCropperModal();
                    } catch (cropErr) {
                        console.error("Görsel işleme hatası:", cropErr);
                        newSaveBtn.disabled = false;
                        newSaveBtn.innerHTML = originalBtnText;
                        closeCropperModal();
                    }
                } else {
                    closeCropperModal();
                }
            }
        });
    };

    const handleFileSelect = (fileInputId, textInputId, previewContainerId, previewImgId) => {
        const fileInput = document.getElementById(fileInputId);
        const textInput = document.getElementById(textInputId);
        const previewContainer = document.getElementById(previewContainerId);
        const previewImg = document.getElementById(previewImgId);

        if (fileInput) {
            fileInput.addEventListener("change", (e) => {
                const file = e.target.files[0];
                if (!file) return;

                let defaultRatio = NaN; // Haber ve slider fotoğraflarında kesilme olmaması için varsayılan olarak tam görsel (serbest oran)
                if (fileInputId === "instaImageFile") {
                    defaultRatio = 0.5625; // 9:16 (Dikey Video/Post)
                } else if (fileInputId === "projImageFile") {
                    defaultRatio = 1.5;
                }

                // Büyük fotoğrafları Cropper'a vermeden önce hızlıca küçült (Chrome donmasını %100 önler)
                const objectUrl = URL.createObjectURL(file);
                const tempImg = new Image();
                tempImg.onload = () => {
                    const maxDim = 1400;
                    let targetUrl = objectUrl;

                    if (tempImg.naturalWidth > maxDim || tempImg.naturalHeight > maxDim) {
                        const scale = Math.min(maxDim / tempImg.naturalWidth, maxDim / tempImg.naturalHeight);
                        const canvas = document.createElement("canvas");
                        canvas.width = Math.round(tempImg.naturalWidth * scale);
                        canvas.height = Math.round(tempImg.naturalHeight * scale);
                        const ctx = canvas.getContext("2d");
                        ctx.drawImage(tempImg, 0, 0, canvas.width, canvas.height);
                        targetUrl = canvas.toDataURL("image/jpeg", 0.85);
                        URL.revokeObjectURL(objectUrl);
                    }

                    openCropperWithImage(targetUrl, defaultRatio, (croppedResult) => {
                        setImageInputValue(textInput, croppedResult);
                        const previewSrc = croppedResult.startsWith("data:") || croppedResult.startsWith("http") || croppedResult.startsWith("../")
                            ? croppedResult
                            : "../" + croppedResult;
                        if (previewImg) previewImg.src = previewSrc;
                        if (previewContainer) previewContainer.style.display = "block";
                    });
                };
                tempImg.onerror = () => {
                    URL.revokeObjectURL(objectUrl);
                    alert("Görsel dosyası okunamadı. Lütfen geçerli bir JPG, PNG veya WEBP seçin.");
                };
                tempImg.src = objectUrl;
            });
        }
    };

    const registerCropButtonHandler = (cropBtnId, textInputId, fileInputId, previewContainerId, previewImgId, defaultRatio = 1.7777777777777777) => {
        const cropBtn = document.getElementById(cropBtnId);
        if (!cropBtn) return;

        cropBtn.addEventListener("click", () => {
            const val = getImageInputValue(textInputId);

            if (val) {
                const src = val.startsWith("data:") ? val : (val.startsWith("../") ? val : "../" + val);
                openCropperWithImage(src, defaultRatio, (croppedResult) => {
                    setImageInputValue(textInputId, croppedResult);
                    const previewImg = document.getElementById(previewImgId);
                    const previewContainer = document.getElementById(previewContainerId);
                    const previewSrc = croppedResult.startsWith("data:") || croppedResult.startsWith("http") || croppedResult.startsWith("../")
                        ? croppedResult
                        : "../" + croppedResult;
                    if (previewImg) previewImg.src = previewSrc;
                    if (previewContainer) previewContainer.style.display = "block";
                });
            } else {
                const fileInput = document.getElementById(fileInputId);
                if (fileInput) fileInput.click();
            }
        });
    };

    handleFileSelect("annImageFile", "annImage", "annImagePreviewContainer", "annImagePreview");
    for (let i = 1; i <= EXTRA_ANN_IMAGE_COUNT; i++) {
        handleFileSelect(`annImage${i}File`, `annImage${i}`, `annImage${i}PreviewContainer`, `annImage${i}Preview`);
    }
    handleFileSelect("projImageFile", "projImage", "projImagePreviewContainer", "projImagePreview");
    handleFileSelect("sliderImageFile", "sliderImage", "sliderImagePreviewContainer", "sliderImagePreview");
    handleFileSelect("instaImageFile", "instaImage", "instaImagePreviewContainer", "instaImagePreview");

    registerCropButtonHandler("cropSliderImageBtn", "sliderImage", "sliderImageFile", "sliderImagePreviewContainer", "sliderImagePreview", NaN);
    registerCropButtonHandler("cropAnnImageBtn", "annImage", "annImageFile", "annImagePreviewContainer", "annImagePreview", NaN);

    // Silme Butonları Olayı
    const registerRemoveImageHandler = (removeBtnId, textInputId, previewContainerId, previewImgId, fileInputId) => {
        const btn = document.getElementById(removeBtnId);
        if (btn) {
            btn.addEventListener("click", () => {
                const textInput = document.getElementById(textInputId);
                const previewContainer = document.getElementById(previewContainerId);
                const previewImg = document.getElementById(previewImgId);
                const fileInput = document.getElementById(fileInputId);

                clearImageInputValue(textInputId);
                if (previewImg) previewImg.src = "";
                if (previewContainer) previewContainer.style.display = "none";
                if (fileInput) fileInput.value = "";
            });
        }
    };

    registerRemoveImageHandler("removeAnnImageBtn", "annImage", "annImagePreviewContainer", "annImagePreview", "annImageFile");
    for (let i = 1; i <= EXTRA_ANN_IMAGE_COUNT; i++) {
        registerRemoveImageHandler(`removeAnnImage${i}Btn`, `annImage${i}`, `annImage${i}PreviewContainer`, `annImage${i}Preview`, `annImage${i}File`);
    }
    registerRemoveImageHandler("removeProjImageBtn", "projImage", "projImagePreviewContainer", "projImagePreview", "projImageFile");
    registerRemoveImageHandler("removeSliderImageBtn", "sliderImage", "sliderImagePreviewContainer", "sliderImagePreview", "sliderImageFile");
    registerRemoveImageHandler("removeInstaImageBtn", "instaImage", "instaImagePreviewContainer", "instaImagePreview", "instaImageFile");

    // Sidebar toggle for mobile view
    const sidebarToggleBtn = document.getElementById("sidebarToggleBtn");
    const sidebar = document.querySelector(".admin-sidebar");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    if (sidebarToggleBtn && sidebar && sidebarOverlay) {
        const toggleSidebar = () => {
            const isActive = sidebar.classList.toggle("active");
            sidebarOverlay.style.display = isActive ? "block" : "none";
        };

        sidebarToggleBtn.addEventListener("click", toggleSidebar);
        sidebarOverlay.addEventListener("click", toggleSidebar);

        // Sidebar link clicks should close sidebar on mobile
        document.querySelectorAll(".admin-menu-item a").forEach(link => {
            link.addEventListener("click", () => {
                if (window.innerWidth <= 992) {
                    sidebar.classList.remove("active");
                    sidebarOverlay.style.display = "none";
                }
            });
        });
    }

    // === SUNUCU SENKRONİZASYON SİSTEMİ ===
    let isServerConnected = false;

    const checkServerConnection = async () => {
        const banner = document.getElementById("serverStatusBanner");
        const icon = document.getElementById("serverStatusIcon");
        const text = document.getElementById("serverStatusText");
        const syncBtn = document.getElementById("forceSyncBtn");

        if (!banner || !icon || !text) return;

        try {
            let data = null;
            let connectedMode = "";

            // Eğer yerelde henüz sunucuya gönderilmemiş bekleyen değişiklikler varsa (db_dirty),
            // asla sunucudan eski veriyi çekip yereldeki haberi silme; önce yereldeki veriyi sunucuya gönder!
            if (localStorage.getItem("db_dirty") === "true") {
                await syncWithLocalServer(true);
                renderAll();
                isServerConnected = true;
                banner.style.backgroundColor = "rgba(16, 185, 129, 0.08)";
                banner.style.borderColor = "rgba(16, 185, 129, 0.25)";
                banner.style.color = "#065f46";
                icon.className = "fa-solid fa-circle-check";
                icon.style.color = "#10b981";
                icon.classList.remove("fa-spin", "fa-circle-notch");
                if (syncBtn) syncBtn.style.display = "inline-flex";
                return;
            }

            // A. Önce yerel Node.js (GitHub otomatik push) sunucusunu kontrol et (yalnızca masaüstünde)
            const nodeStatusCandidates = [];
            if ((window.location.host === "localhost:3000" || window.location.host === "127.0.0.1:3000") && window.location.protocol.startsWith('http')) {
                nodeStatusCandidates.push("../api/status");
            } else if ((typeof isMobileClient !== "function" || !isMobileClient()) && window.location.protocol === "http:") {
                nodeStatusCandidates.push("http://localhost:3000/api/status");
            }
            for (const nodeStatusUrl of nodeStatusCandidates) {
                try {
                    const response = typeof fetchWithTimeout === "function"
                        ? await fetchWithTimeout(nodeStatusUrl, { cache: "no-store" }, 900)
                        : await fetch(nodeStatusUrl);
                    if (response.ok && (response.headers.get("content-type") || "").includes("application/json")) {
                        const statusData = await response.json();
                        if (statusData.success) {
                            connectedMode = "Otomatik GitHub Push Sunucusu (Node.js/Git)";
                            // Canlı siteden (telefondan) bulut veritabanına gönderilen yeni üye başvurusu ve yorumları da çekip birleştir
                            if (typeof fetchCloudDbJson === "function") {
                                const cloudRes = await fetchCloudDbJson();
                                if (cloudRes && cloudRes.data && typeof saveLocalData === "function") {
                                    saveLocalData({
                                        members: cloudRes.data.members,
                                        comments: cloudRes.data.comments,
                                        suggestions: cloudRes.data.suggestions,
                                        deleted_comment_ids: cloudRes.data.deleted_comment_ids,
                                        deleted_member_emails: cloudRes.data.deleted_member_emails
                                    }, true);
                                }
                            }
                            data = {
                                members: JSON.parse(localStorage.getItem("members") || "[]"),
                                announcements: JSON.parse(localStorage.getItem("announcements") || "[]"),
                                comments: JSON.parse(localStorage.getItem("comments") || "[]"),
                                suggestions: JSON.parse(localStorage.getItem("suggestions") || "[]"),
                                slider_items: JSON.parse(localStorage.getItem("slider_items") || "[]"),
                                instagram_posts: JSON.parse(localStorage.getItem("instagram_posts") || "[]"),
                                projects: JSON.parse(localStorage.getItem("projects") || "[]"),
                                admin_password: localStorage.getItem("admin_password") || "admin123"
                            };
                            break;
                        }
                    }
                } catch (_) {}
            }

            // B. Try local PHP API check if not matched by Node.js
            if (!data && window.location.protocol.startsWith('http')) {
                try {
                    const localApiUrl = "../api.php?action=get_data";
                    const response = await fetch(localApiUrl, { cache: "no-store" });
                    if (response.ok && (response.headers.get("content-type") || "").includes("application/json")) {
                        data = await response.json();
                        connectedMode = "Yerel Sunucu (PHP/data)";
                    }
                } catch (localErr) {
                    console.log("Yerel PHP API check failed, falling back to Cloud DB check.");
                }
            }

            // Fallback to Cloud DB if local fetch failed or not running on http
            if (!data) {
                if (typeof fetchCloudDbJson === "function") {
                    const cloudRes = await fetchCloudDbJson();
                    if (cloudRes && cloudRes.data) {
                        data = cloudRes.data;
                        connectedMode = "Canlı Bulut Senkronizasyonu";
                    } else if (typeof putCloudDbJson === "function" && typeof getFullLocalDatabaseSnapshot === "function") {
                        const created = await putCloudDbJson(getFullLocalDatabaseSnapshot());
                        if (created) {
                            data = getFullLocalDatabaseSnapshot();
                            connectedMode = "Bulut Veritabanı (Yeni Senkronize)";
                        }
                    }
                }
                if (!data) {
                    throw new Error("Bulut veritabanına erişilemedi.");
                }
            }

            if (data) {
                if (typeof saveLocalData === "function") {
                    saveLocalData(data, true);
                } else {
                    if (data.members) localStorage.setItem("members", JSON.stringify(data.members));
                    if (data.announcements) {
                        const mergedAnns = typeof mergeAnnouncementsWithDefaults === 'function' ? mergeAnnouncementsWithDefaults(data.announcements) : data.announcements;
                        localStorage.setItem("announcements", JSON.stringify(mergedAnns));
                    }
                    if (data.comments) localStorage.setItem("comments", JSON.stringify(data.comments));
                    if (data.suggestions) localStorage.setItem("suggestions", JSON.stringify(data.suggestions));
                    if (data.slider_items) {
                        const mergedSlides = typeof mergeSlidesWithDefaults === 'function' ? mergeSlidesWithDefaults(data.slider_items) : data.slider_items;
                        localStorage.setItem("slider_items", JSON.stringify(mergedSlides));
                    }
                    if (data.instagram_posts) localStorage.setItem("instagram_posts", JSON.stringify(data.instagram_posts));
                    if (data.projects) localStorage.setItem("projects", JSON.stringify(data.projects));
                    if (data.admin_password) localStorage.setItem("admin_password", data.admin_password);
                }
                
                updateStats();
                renderApplications();
                renderMembers();
                renderComments();
                renderSuggestions();
                renderAnnouncementsList();
                renderSliderItems();
                renderInstagramItems();
            }

            isServerConnected = true;

            const isGitMode = connectedMode.includes("Node.js/Git");
            if (isGitMode) {
                banner.style.backgroundColor = "rgba(16, 185, 129, 0.08)";
                banner.style.borderColor = "rgba(16, 185, 129, 0.25)";
                banner.style.color = "#065f46";
                icon.className = "fa-solid fa-circle-check";
                icon.style.color = "#10b981";
                icon.classList.remove("fa-spin", "fa-circle-notch");
                text.innerHTML = `<strong>${connectedMode} Aktif</strong> - Yaptığınız değişiklikler otomatik olarak GitHub'a push edilecektir.`;

                // Tarayıcıda veya bulutta daha önce canlı siteden girilmiş ama henüz js/auth-shared.js'e yazılmamış haber, üye veya yorum varsa otomatik GitHub'a push et!
                const localAnns = JSON.parse(localStorage.getItem("announcements") || "[]");
                const hasUnpushedLocalNews = typeof DEFAULT_ANNOUNCEMENTS !== "undefined" && localAnns.some(a =>
                    a && (!DEFAULT_ANNOUNCEMENTS.some(d => d.id === a.id) || (a.updatedViaAdmin && (() => {
                        const def = DEFAULT_ANNOUNCEMENTS.find(d => d.id === a.id);
                        return !def || def.title !== a.title || def.content !== a.content || def.image !== a.image;
                    })()))
                );
                const localMembers = JSON.parse(localStorage.getItem("members") || "[]");
                const hasUnpushedMembers = typeof DEFAULT_MEMBERS !== "undefined" && (
                    localMembers.length !== DEFAULT_MEMBERS.length ||
                    localMembers.some(m => {
                        const defM = DEFAULT_MEMBERS.find(d => String(d.email || "").toLowerCase() === String(m.email || "").toLowerCase());
                        return !defM || defM.status !== m.status;
                    })
                );
                const localComments = JSON.parse(localStorage.getItem("comments") || "[]");
                const hasUnpushedComments = typeof DEFAULT_COMMENTS !== "undefined" && (
                    localComments.length !== DEFAULT_COMMENTS.length ||
                    localComments.some(c => {
                        const defC = DEFAULT_COMMENTS.find(d => d.id === c.id);
                        return !defC || defC.status !== c.status;
                    })
                );
                if (hasUnpushedLocalNews || hasUnpushedMembers || hasUnpushedComments) {
                    await syncWithLocalServer(true);
                }
            } else {
                banner.style.backgroundColor = "rgba(245, 158, 11, 0.10)";
                banner.style.borderColor = "rgba(245, 158, 11, 0.35)";
                banner.style.color = "#92400e";
                icon.className = "fa-solid fa-triangle-exclamation";
                icon.style.color = "#f59e0b";
                icon.classList.remove("fa-spin", "fa-circle-notch");
                text.innerHTML = `<strong>Yerel GitHub Sunucusu Kapalı (${connectedMode})</strong> - GitHub'a otomatik push için bilgisayarınızda <code>Yonetim-Panelini-Ac.bat</code> dosyasını çalıştırıp sağdaki kaydet butonuna tıklayın.`;
            }
            
            if (syncBtn) {
                syncBtn.style.display = "inline-flex";
            }
        } catch (err) {
            isServerConnected = true;
            
            banner.style.backgroundColor = "rgba(245, 158, 11, 0.10)";
            banner.style.borderColor = "rgba(245, 158, 11, 0.35)";
            banner.style.color = "#92400e";
            
            icon.className = "fa-solid fa-triangle-exclamation";
            icon.style.color = "#f59e0b";
            icon.classList.remove("fa-spin", "fa-circle-notch");
            
            text.innerHTML = `<strong>Yerel GitHub Sunucusu Kapalı (Tarayıcı Depolama Modu)</strong> - Değişiklikler tarayıcınızda saklandı. GitHub'a göndermek için bilgisayarınızda <code>Yonetim-Panelini-Ac.bat</code> açıkken sağdaki kaydet butonuna tıklayın.`;
            
            if (syncBtn) {
                syncBtn.style.display = "inline-flex";
            }
        }
    };

    const syncWithLocalServer = async (quiet = false) => {
        try {
            localStorage.setItem("db_dirty", "true"); // Mark as dirty since we have new local modifications
            const result = await uploadDataToCloud();
            if (result) {
                const statusSpan = document.getElementById("serverStatusText");
                const banner = document.getElementById("serverStatusBanner");
                const icon = document.getElementById("serverStatusIcon");
                const timeStr = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

                if (typeof result === "object" && result.mode === "git") {
                    localStorage.removeItem("db_dirty");
                    if (result.gitPush) {
                        if (banner && icon) {
                            banner.style.backgroundColor = "rgba(16, 185, 129, 0.08)";
                            banner.style.borderColor = "rgba(16, 185, 129, 0.25)";
                            banner.style.color = "#065f46";
                            icon.className = "fa-solid fa-circle-check";
                            icon.style.color = "#10b981";
                        }
                        if (statusSpan) {
                            statusSpan.innerHTML = `<strong>GitHub'a Push Edildi!</strong> - Değişiklikler dosyalara yazıldı ve GitHub'a gönderildi (${timeStr}).`;
                        }
                        if (!quiet) {
                            alert("Tüm değişiklikler dosyalara kaydedildi ve GitHub'a başarıyla push edildi!");
                        }
                    } else {
                        if (statusSpan) {
                            statusSpan.innerHTML = `<strong>Dosyalara Kaydedildi (Git Push Uyarısı)</strong> - Yerel dosyalar güncellendi ancak Git push yapılamadı (${timeStr}): ${result.gitError || ''}`;
                        }
                        if (!quiet) {
                            alert("Değişiklikler yerel dosyalara kaydedildi ancak GitHub push sırasında hata oluştu:\n" + (result.gitError || ""));
                        }
                    }
                } else {
                    localStorage.removeItem("db_dirty");
                    if (statusSpan) {
                        statusSpan.innerHTML = `<strong>Tarayıcıya Kaydedildi (${timeStr})</strong> - GitHub'a push edilmesi için bilgisayarınızda <code>Yonetim-Panelini-Ac.bat</code> açıkken kaydedin.`;
                    }
                    if (!quiet) {
                        alert("Değişiklikler tarayıcı/bulut hafızasına kaydedildi.\n\nGitHub'a kalıcı olarak push edilmesi için lütfen bilgisayarınızda Yonetim-Panelini-Ac.bat açıkken bu butona tekrar tıklayın.");
                    }
                }
            } else {
                throw new Error("Buluta kaydetme başarısız oldu.");
            }
        } catch (err) {
            console.error('[Senkronizasyon] Bulut veritabanı hatası:', err);
            if (!quiet) {
                alert("Sunucuya bağlanırken hata oluştu. Değişiklikler yerel tarayıcınızda güvendedir; Yonetim-Panelini-Ac.bat çalıştırarak GitHub'a gönderebilirsiniz.");
            }
        }
    };

    // ImgBB Görsel Bulut Yükleme Fonksiyonu
    const uploadImageToImgBB = async (base64Data) => {
        const apiKey = localStorage.getItem("imgbb_api_key") || "";
        if (!apiKey) return null;

        let base64Image = base64Data;
        if (base64Data.startsWith("data:")) {
            base64Image = base64Data.split(",")[1];
        }

        const formData = new FormData();
        formData.append("image", base64Image);

        try {
            const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
                method: "POST",
                body: formData
            });

            if (response.ok) {
                const resData = await response.json();
                if (resData && resData.data && resData.data.url) {
                    return resData.data.url;
                }
            }
            console.error("ImgBB upload failed:", response.status);
            return null;
        } catch (err) {
            console.error("ImgBB connection error:", err);
            return null;
        }
    };

    // ImgBB API Anahtarı Ayarları
    const imgbbKeyInput = document.getElementById("imgbbApiKeyInput");
    const saveImgbbKeyBtn = document.getElementById("saveImgbbKeyBtn");
    
    if (imgbbKeyInput && saveImgbbKeyBtn) {
        imgbbKeyInput.value = localStorage.getItem("imgbb_api_key") || "";
        
        saveImgbbKeyBtn.addEventListener("click", () => {
            const val = imgbbKeyInput.value.trim();
            localStorage.setItem("imgbb_api_key", val);
            alert("ImgBB API Anahtarı başarıyla kaydedildi!");
        });
    }

    // Force Sync butonu
    const forceSyncBtn = document.getElementById("forceSyncBtn");
    if (forceSyncBtn) {
        forceSyncBtn.addEventListener("click", () => {
            syncWithLocalServer(false);
        });
    }

    // Bağlantı kontrolünü tetikle
    checkServerConnection();

    // Telefondan veya başka cihazdan yapılan yeni üyelik ve yorumları sayfa yenilemeye gerek kalmadan canlı çek
    let livePollBusy = false;
    let autoPersistTimer = null;
    const pollLiveCloudUpdates = async () => {
        if (livePollBusy || document.hidden) return;
        if (localStorage.getItem("db_dirty") === "true") return;
        if (typeof fetchCloudDbJson !== "function" || typeof saveLocalData !== "function") return;

        livePollBusy = true;
        try {
            const beforeMembers = localStorage.getItem("members") || "";
            const beforeComments = localStorage.getItem("comments") || "";
            const beforeSuggestions = localStorage.getItem("suggestions") || "";

            const cloudRes = await fetchCloudDbJson();
            if (cloudRes && cloudRes.data) {
                saveLocalData({
                    members: cloudRes.data.members,
                    comments: cloudRes.data.comments,
                    suggestions: cloudRes.data.suggestions,
                    deleted_comment_ids: cloudRes.data.deleted_comment_ids,
                    deleted_member_emails: cloudRes.data.deleted_member_emails
                }, true);

                const afterMembers = localStorage.getItem("members") || "";
                const afterComments = localStorage.getItem("comments") || "";
                const afterSuggestions = localStorage.getItem("suggestions") || "";

                if (beforeMembers !== afterMembers || beforeComments !== afterComments || beforeSuggestions !== afterSuggestions) {
                    updateStats();
                    renderApplications();
                    renderMembers();
                    renderComments();
                    renderSuggestions();

                    const statusSpan = document.getElementById("serverStatusText");
                    const nowStr = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                    if (statusSpan && !statusSpan.innerHTML.includes("Uyarısı")) {
                        const isLocalNode = window.location.host === "localhost:3000" || window.location.host === "127.0.0.1:3000";
                        if (isLocalNode) {
                            statusSpan.innerHTML = `<strong>Canlı Veri Alındı (${nowStr})</strong> - Yeni mobil üyelik/yorum algılandı, GitHub dosyalarına kaydediliyor...`;
                            clearTimeout(autoPersistTimer);
                            autoPersistTimer = setTimeout(() => {
                                syncWithLocalServer(true);
                            }, 2500);
                        } else {
                            statusSpan.innerHTML = `<strong>Canlı Bulut Senkronizasyonu Aktif (${nowStr})</strong> - Yeni mobil üyelik/yorum ekrana yansıtıldı.`;
                        }
                    }
                }
            }
        } catch (_) {
        } finally {
            livePollBusy = false;
        }
    };

    setInterval(pollLiveCloudUpdates, 6000);
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) pollLiveCloudUpdates();
    });
    window.addEventListener("focus", pollLiveCloudUpdates);
});
