<?php
if (!defined('SECURE_API')) {
    header('HTTP/1.1 403 Forbidden');
    exit('Erişim Engellendi.');
}
?>
{
    "admin_password": "admin123",
    "projects": [],
    "members": [
        {
            "email": "uye@dernek.org.tr",
            "password": "uye123",
            "fullName": "Ahmet Yılmaz",
            "tcNo": "12345678901",
            "birthPlace": "Ankara",
            "birthDate": "1994-05-12",
            "fatherName": "Mehmet",
            "motherName": "Fatma",
            "maritalStatus": "Bekar",
            "bloodGroup": "A+",
            "disabilityType": "Bedensel",
            "disabilityRatio": "45",
            "gender": "Erkek",
            "phone": "5551234567",
            "education": "Lisans",
            "city": "Ankara",
            "address": "İstasyon Mah. Tüzün Cad. Dış Kapı No: 33 Akaraatlı Apt. İç Kapı No: - Etimesgut / ANKARA / TÜRKİYE",
            "memberNo": "UD-2026-0001",
            "duesDebt": 120,
            "status": "approved"
        }
    ],
    "announcements": [
        {
            "id": "ann-engelliler-gunu-deneme",
            "title": "Engelliler Günü Deneme",
            "category": "Kurumsal",
            "content": "Denemelerde başarılı olalım.",
            "image": "cover-engelliler-gunu-deneme.jpg",
            "date": "2026-12-05"
        },
        {
            "id": "ann-3-aralik-dunya-engelliler-gunu",
            "title": "3 Aralık Dünya Engelliler Günü",
            "category": "Farkındalık",
            "content": "Engellilik bir eksiklik değil, hayatın farklı bir gerçeğidir. Her birey gibi engelli bireylerin de eşit haklara sahip olduğu, sevgiye, saygıya ve anlayışa layık olduğu unutulmamalıdır.\\n\\n3 Aralık Dünya Engelliler Günü, engelli bireylerin yaşadığı zorluklara dikkat çekmek, toplumsal farkındalığı artırmak ve herkes için daha erişilebilir, eşit ve engelsiz bir dünya oluşturmak amacıyla kutlanmaktadır.\\n\\nUnutmayalım ki asıl engel, insanların önüne koyduğumuz fiziksel ve zihinsel engellerdir. Önemli olan farklılıklarımızı kabul etmek, birbirimize destek olmak ve kimseyi dışlamadan birlikte yaşamayı öğrenmektir.\\n\\nEngelleri sevgiyle, saygıyla ve dayanışmayla aşabiliriz. Çünkü engelsiz bir dünya, herkesin eşit fırsatlara sahip olduğu bir dünyadır.\\n\\nTüm engelli bireylerin 3 Aralık Dünya Engelliler Günü kutlu olsun!",
            "image": "cover-3-aralik-dunya-engelliler-gunu.webp",
            "date": "2026-12-03",
            "link": "haber-3-aralik-dunya-engelliler-gunu.html"
        },
        {
            "id": "ann-sivas-tasra-toplantisi",
            "title": "Gönül Köprüsü Taşra Teşkilat Toplantılarına Sivas'ta Start Verildi",
            "category": "Kurumsal",
            "content": "Gönül Köprüsü Derneği olarak, yereldeki teşkilatlanma çalışmalarımıza ve engelli hakları mücadelemize ivme kazandırmak amacıyla başlattığımız Taşra Teşkilat Toplantılarına Sivas'ta start verdik. Tüm Engelliler Derneği, Umut Veren Eller ve Sivas İyilik Derneği ile verimli istişareler gerçekleştirdik.",
            "image": "cover-sivas-tasra-toplantisi.webp",
            "image1": "sivas-tasra-toplantisi-1.webp",
            "image2": "sivas-tasra-toplantisi-2.webp",
            "image3": "sivas-tasra-toplantisi-3.webp",
            "date": "2026-07-04",
            "link": "haber-sivas-tasra-toplantisi.html"
        },
        {
            "id": "ann-eti-maden",
            "title": "Eti Maden İşletmeleri Genel Müdür Yardımcısı Sayın Hüseyin Uyan'a Ziyaret",
            "category": "Kurumsal",
            "content": "Dernek heyetimiz, Eti Maden İşletmeleri Genel Müdür Yardımcısı Sayın Hüseyin UYAN'ı makamında ziyaret ederek çalışmalar ve geleceğe yönelik projeler hakkında görüş alışverişinde bulundu.",
            "image": "cover-eti-maden.webp",
            "image1": "eti-maden-ziyaret-2.webp",
            "date": "2026-06-20",
            "link": "haber-eti-maden-ziyaret.html"
        },
        {
            "id": "ann-sivil-toplum-calistayi",
            "title": "Ankara Sivil Topluma Rehberlik Çalıştayı'na Katılım",
            "category": "Kurumsal",
            "content": "T.C. İçişleri Bakanlığı Sivil Toplumla İlişkiler Genel Müdürlüğü tarafından düzenlenen çalıştaya derneğimizi temsilen Genel Başkanımız ve Genel Başkan Yardımcımız katılım sağlamıştır.",
            "image": "cover-sivil-toplum-calistayi.webp",
            "date": "2026-06-19",
            "link": "haber-sivil-toplum-calistayi.html"
        },
        {
            "id": "ann-euas-ziyaret",
            "title": "EÜAŞ Genel Müdürü Sayın Zafer Benli'ye Teşekkür Ziyareti",
            "category": "Kurumsal",
            "content": "Mersin Taşucu Denizkent Eğitim Tesislerinde gerçekleştirdiğimiz kampa vermiş oldukları destek nedeniyle EÜAŞ Genel Müdürü Sayın Zafer BENLİ'yi makamında ziyaret edip plaket takdim ettik.",
            "image": "cover-euas-ziyaret.webp",
            "image1": "euas-ziyaret-1.webp",
            "image2": "euas-ziyaret-2.webp",
            "date": "2026-06-18",
            "link": "haber-euas-ziyaret.html"
        },
        {
            "id": "ann-tesekkur-belgesi",
            "title": "Değerli Üyelerimize Teşekkür Belgeleri Takdim Edildi",
            "category": "Eğitim",
            "content": "EÜAŞ Mersin Taşucu Denizkent Eğitim Tesislerinde gerçekleştirilen Eğitim ve Değerlendirme Kampı son gününde katılımcılarımıza teşekkür belgeleri takdim edildi.",
            "image": "cover-kamp-tesekkur-belgesi.webp",
            "date": "2026-06-17",
            "link": "haber-kamp-tesekkur-belgesi.html"
        },
        {
            "id": "ann-rehberlik-bulusmasi",
            "title": "Ankara Sivil Toplum Rehberlik Buluşması",
            "category": "Kurumsal",
            "content": "Engelli Memur & İşçi Derneği olarak, Ankara Sivil Toplum Rehberlik Buluşmasına dernek heyetimizle iştirak ettik.",
            "image": "cover-sivil-toplum-calistayi.webp",
            "date": "2026-06-16",
            "link": "haber-sivil-toplum-rehberlik-bulusmasi.html"
        },
        {
            "id": "ann-il-baskanlari-toplantisi",
            "title": "Genişletilmiş İl Başkanları Toplantısı Gerçekleştirildi",
            "category": "Kurumsal",
            "content": "Genişletilmiş İl Başkanları Toplantımızı Yönetim Kurulumuz ve 61 il temsilcimizin tamamının katılımı ile gerçekleştirdik.",
            "image": "cover-il-baskanlari-toplantisi.webp",
            "date": "2026-06-15",
            "link": "haber-il-baskanlari-toplantisi.html"
        },
        {
            "id": "ann-il-muduru-ziyaret",
            "title": "Aile ve Sosyal Hizmetler İl Müdürü Sn. Cüneyd Özdemir'e Ziyaret",
            "category": "Kurumsal",
            "content": "Genel Başkanımız Erhan ÖZCAN ve Teşkilatlandırma Başkanımız Seyfettin YEGEN, İl Müdürü Sn. Cüneyd Özdemir'i makamında ziyaret etti.",
            "image": "cover-aile-sosyal-mudur-ziyaret.webp",
            "date": "2026-06-14",
            "link": "haber-aile-sosyal-mudur-ziyaret.html"
        },
        {
            "id": "ann-genel-mudurluk-ziyaret",
            "title": "Genel Müdürlük Ziyareti ve Birlikteliğimiz",
            "category": "Kurumsal",
            "content": "Genel Başkanımız Erhan ÖZCAN ile birlikte Genel Müdürlük makamında gerçekleştirilen ziyaret ve ortak çalışma alanlarımız ele alındı.",
            "image": "cover-genel-mudurluk-ziyaret.webp",
            "date": "2026-06-13",
            "link": "haber-genel-mudurluk-ziyaret.html"
        },
        {
            "id": "ann-saglik-raporlari-yonetmelik",
            "title": "Yeni Sağlık Raporları Yönetmeliği Yürürlüğe Girdi",
            "category": "Kurumsal",
            "content": "Sağlık Bakanlığı, engelli bireylerin sağlık kurulu rapor süreçlerini kolaylaştıran yeni mevzuat ve yönetmeliği yayınladı.",
            "image": "cover-saglik-raporlari-yonetmelik.webp",
            "date": "2026-06-12",
            "link": "haber-saglik-raporlari-yonetmelik.html"
        },
        {
            "id": "ann-meb-ziyaret",
            "title": "MEB Özel Eğitim ve Rehberlik Hizmetleri Genel Müdürü'ne Ziyaret",
            "category": "Eğitim",
            "content": "Genel Başkanımız Erhan ÖZCAN ve heyetimiz, MEB Özel Eğitim ve Rehberlik Hizmetleri Genel Müdürü'nü ziyaret etti.",
            "image": "cover-meb-ziyaret.webp",
            "date": "2026-06-11",
            "link": "haber-meb-ziyaret.html"
        },
        {
            "id": "ann-kamp-ilk-gun",
            "title": "Denizkent Eğitim ve Değerlendirme Kampımızın İlk Günü Başladı",
            "category": "Sosyal",
            "content": "Engelli Memur & İşçi Derneği olarak, Mersin Taşucu Denizkent Eğitim Tesislerinde gerçekleştirdiğimiz Eğitim ve Değerlendirme Kampımızın ilk günü heyecanla başladı.",
            "image": "cover-kamp-ilk-gun.webp",
            "date": "2026-06-10",
            "link": "haber-kamp-ilk-gun.html"
        },
        {
            "id": "ann-kamp-tekne-turu",
            "title": "Kamp Etkinliği: Akdeniz'in Eşsiz Güzelliğinde Tekne Turu",
            "category": "Sosyal",
            "content": "Engelli Memur & İşçi Derneği olarak, EÜAŞ Mersin Taşucu Denizkent Eğitim Tesislerinde gerçekleştirdiğimiz Eğitim ve Değerlendirme Kampı katılımcıları Akdeniz'in eşsiz sularında tekne turuna katıldı.",
            "image": "cover-kamp-tekne-turu.webp",
            "date": "2026-06-09",
            "link": "haber-kamp-tekne-turu.html"
        },
        {
            "id": "ann-kamp-istisare-toplantisi",
            "title": "Denizkent Kampı Kapsamında İstişare ve Değerlendirme Toplantısı",
            "category": "Eğitim",
            "content": "Engelli Memur & İşçi Derneği olarak, EÜAŞ Mersin Taşucu Denizkent Eğitim Tesislerinde düzenlediğimiz Eğitim ve Değerlendirme Kampımız kapsamında genişletilmiş istişare toplantısı yapıldı.",
            "image": "cover-kamp-istisare-toplantisi.webp",
            "date": "2026-06-08",
            "link": "haber-kamp-istisare-toplantisi.html"
        },
        {
            "id": "ann-kamp-tanitim-videosu",
            "title": "Mersin Taşucu Denizkent Toplantı ve İstişare Kampı Videosu",
            "category": "Sosyal",
            "content": "Engelli Memur & İşçi Derneği olarak Mersin Silifke Taşucu Denizkent Toplantı ve İstişare Kampımızdan derlediğimiz video bültenimiz yayınlandı.",
            "image": "cover-kamp-tanitim-videosu.webp",
            "date": "2026-06-07",
            "link": "haber-kamp-tanitim-videosu.html"
        },
        {
            "id": "ann-kamp-album",
            "title": "Mersin Taşucu Denizkent Kampı Fotoğraf Albümü",
            "category": "Sosyal",
            "content": "Mersin Silifke Taşucu Denizkent Toplantı ve İstişare Kampımızdan derlediğimiz fotoğraf albümümüz sosyal medya hesaplarımızda yayınlandı.",
            "image": "cover-kamp-album.webp",
            "date": "2026-06-06",
            "link": "haber-kamp-album.html"
        },
        {
            "id": "ann-kamp-canli-muzik",
            "title": "Eğitim Kampımızda Canlı Müzik Eşliğinde Unutulmaz Bir Dayanışma Gecesi",
            "category": "Sosyal",
            "content": "Engelli Memur & İşçi Derneği tarafından EÜAŞ Mersin Taşucu Denizkent Eğitim Tesislerinde düzenlenen Eğitim ve Değerlendirme Kampımız kapsamında canlı müzik etkinliği yapıldı.",
            "image": "cover-kamp-canli-muzik.webp",
            "date": "2026-06-06",
            "link": "haber-kamp-canli-muzik.html"
        }
    ],
    "comments": [
        {
            "id": "comm-1",
            "targetId": "ann-tesekkur-belgesi",
            "authorName": "Ahmet Yılmaz",
            "authorEmail": "uye@dernek.org.tr",
            "content": "Kamp gerçekten harikaydı, tüm organizasyon ekibine teşekkür ederim.",
            "date": "2026-06-20 18:30",
            "status": "approved"
        }
    ],
    "suggestions": [
        {
            "id": "sug-1",
            "authorName": "Ahmet Yılmaz",
            "authorEmail": "uye@dernek.org.tr",
            "subject": "Tekerlekli Sandalye Rampa Talebi",
            "message": "Dernek binamızın girişindeki rampanın eğimi biraz fazla, düzeltilmesini talep ediyorum.",
            "date": "2026-06-24 15:45"
        }
    ],
    "slider_items": [
        {
            "id": "slide-engelliler-gunu-deneme",
            "title": "Engelliler Günü Deneme",
            "category": "Kurumsal",
            "content": "Denemelerde başarılı olalım.",
            "image": "cover-engelliler-gunu-deneme.jpg",
            "date": "2026-12-05",
            "link": "haber-detay.html?id=ann-engelliler-gunu-deneme"
        },
        {
            "id": "slide-3-aralik-dunya-engelliler-gunu",
            "title": "3 Aralık Dünya Engelliler Günü",
            "category": "Farkındalık",
            "content": "Engellilik bir eksiklik değil, hayatın farklı bir gerçeğidir. Her birey gibi engelli bireylerin de eşit haklara sahip olduğu, sevgiye, saygıya ve anlayışa layık olduğu unutulmamalıdır.",
            "image": "cover-3-aralik-dunya-engelliler-gunu.webp",
            "date": "2026-12-03",
            "link": "haber-3-aralik-dunya-engelliler-gunu.html"
        },
        {
            "id": "slide-sivas-tasra-toplantisi",
            "title": "Gönül Köprüsü Taşra Teşkilat Toplantılarına Sivas'ta Start Verildi",
            "category": "Kurumsal",
            "content": "Gönül Köprüsü Derneği olarak, yereldeki teşkilatlanma çalışmalarımıza ve engelli hakları mücadelemize ivme kazandırmak amacıyla başlattığımız Taşra Teşkilat Toplantılarına Sivas'ta start verdik.",
            "image": "cover-sivas-tasra-toplantisi.webp",
            "date": "2026-07-04",
            "link": "haber-sivas-tasra-toplantisi.html"
        },
        {
            "id": "slide-1",
            "title": "Eti Maden İşletmeleri Genel Müdür Yardımcısı Sayın Hüseyin Uyan'a Ziyaret",
            "category": "Kurumsal",
            "content": "Dernek heyetimiz, Eti Maden İşletmeleri Genel Müdür Yardımcısı Sayın Hüseyin UYAN'ı makamında ziyaret ederek çalışmalar ve geleceğe yönelik projeler hakkında görüş alışverişinde bulundu.",
            "image": "cover-eti-maden.webp",
            "date": "2026-06-20",
            "link": "haber-eti-maden-ziyaret.html"
        },
        {
            "id": "slide-2",
            "title": "Ankara Sivil Topluma Rehberlik Çalıştayı'na Katılım",
            "category": "Kurumsal",
            "content": "T.C. İçişleri Bakanlığı Sivil Toplumla İlişkiler Genel Müdürlüğü tarafından düzenlenen çalıştaya derneğimizi temsilen Genel Başkanımız ve Genel Başkan Yardımcımız katılım sağlamıştır.",
            "image": "cover-sivil-toplum-calistayi.webp",
            "date": "2026-06-19",
            "link": "haber-sivil-toplum-calistayi.html"
        },
        {
            "id": "slide-3",
            "title": "Değerli Üyelerimize Teşekkür Belgeleri Takdim Edildi",
            "category": "Eğitim",
            "content": "EÜAŞ Mersin Taşucu Denizkent Eğitim Tesislerinde gerçekleştirilen Eğitim ve Değerlendirme Kampı son gününde katılımcılarımıza teşekkür belgeleri takdim edildi.",
            "image": "cover-kamp-tesekkur-belgesi.webp",
            "date": "2026-06-17",
            "link": "haber-kamp-tesekkur-belgesi.html"
        }
    ],
    "instagram_posts": [
        {
            "id": "insta-1",
            "title": "Genel Başkanımızla Röportaj Videosu",
            "link": "https://www.instagram.com/reels/DaF2NcZqZkv/",
            "image": "cover-kamp-tanitim-videosu.webp",
            "username": "@koprusu.gonul"
        },
        {
            "id": "insta-2",
            "title": "Değerli Üyelerimize Teşekkür Belgeleri",
            "link": "https://www.instagram.com/koprusu.gonul/",
            "image": "cover-kamp-tesekkur-belgesi.webp",
            "username": "@koprusu.gonul"
        },
        {
            "id": "insta-3",
            "title": "Genişletilmiş İl Başkanları Toplantısı",
            "link": "https://www.instagram.com/koprusu.gonul/",
            "image": "cover-il-baskanlari-toplantisi.webp",
            "username": "@koprusu.gonul"
        }
    ]
}
