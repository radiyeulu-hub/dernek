<?php
// api.php - Dernek Portalı Sunucu Arayüzü

// Hata ayıklama modunu aç
ini_set('display_errors', 0);
error_reporting(E_ALL);

// CORS Ayarları
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

define('SECURE_API', true);
$db_file = __DIR__ . '/data/database.php';

// Veritabanını okuma fonksiyonu
function read_db() {
    global $db_file;
    if (!file_exists($db_file)) {
        return [
            "admin_password" => "admin123",
            "projects" => [],
            "members" => [],
            "announcements" => [],
            "comments" => [],
            "suggestions" => [],
            "slider_items" => [],
            "instagram_posts" => []
        ];
    }
    
    $content = file_get_contents($db_file);
    // PHP koruma kodlarını temizle
    $json_start = strpos($content, '?>');
    if ($json_start !== false) {
        $json_str = substr($content, $json_start + 2);
    } else {
        $json_str = $content;
    }
    
    $data = json_decode(trim($json_str), true);
    return is_array($data) ? $data : [];
}

// Veritabanını kaydetme fonksiyonu
function save_db($data) {
    global $db_file;
    
    $dir = dirname($db_file);
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
    
    $json_str = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    
    $file_content = "<?php\n";
    $file_content .= "if (!defined('SECURE_API')) {\n";
    $file_content .= "    header('HTTP/1.1 403 Forbidden');\n";
    $file_content .= "    exit('Erişim Engellendi.');\n";
    $file_content .= "}\n";
    $file_content .= "?>\n";
    $file_content .= $json_str;
    
    return file_put_contents($db_file, $file_content) !== false;
}

$action = isset($_GET['action']) ? $_GET['action'] : '';

function extract_base64_image($val, $prefix = 'haber') {
    if (!is_string($val)) return $val;
    if (strpos($val, 'data:image/') === 0) {
        if (preg_match('/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/', $val, $matches)) {
            $raw_ext = strtolower($matches[1]);
            $ext = ($raw_ext === 'png') ? 'png' : (($raw_ext === 'webp') ? 'webp' : 'jpg');
            $safe_prefix = preg_replace('/[^a-zA-Z0-9-_]/', '-', (string)$prefix);
            $upload_dir = __DIR__ . '/uploads';
            if (!is_dir($upload_dir)) {
                mkdir($upload_dir, 0755, true);
            }
            $filename = 'uploads/cover-' . $safe_prefix . '-' . time() . '-' . mt_rand(100, 999) . '.' . $ext;
            $decoded = base64_decode($matches[2]);
            if ($decoded !== false && file_put_contents(__DIR__ . '/' . $filename, $decoded) !== false) {
                return $filename;
            }
        }
    } elseif ($val !== '' && strpos($val, 'http') !== 0 && strpos($val, '../') === 0) {
        return substr($val, 3);
    }
    return $val;
}

switch ($action) {
    case 'upload_image':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            echo json_encode(["success" => false, "message" => "Yalnızca POST isteği kabul edilir."]);
            exit;
        }
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input || empty($input['image'])) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Görsel verisi bulunamadı."]);
            exit;
        }
        $prefix = isset($input['prefix']) ? $input['prefix'] : 'haber';
        $saved_url = extract_base64_image($input['image'], $prefix);
        echo json_encode(["success" => true, "url" => $saved_url]);
        break;

    case 'get_data':
        $db = read_db();
        // Şifreleri dış dünyaya gönderme (Güvenlik için admin_password'ü kaldırıyoruz)
        unset($db['admin_password']);
        
        // Üyelerin şifrelerini ve kişisel verilerini sansürleyelim (Sadece onaylı üyelerin isim vb. bilgilerini göndermek gerekebilir)
        // Ancak yönetim paneli tüm verileri isteyeceği için bu basit yapıda tümünü gönderiyoruz.
        // Güvenliği artırmak için giriş yapan kullanıcının rolüne göre de filtreleme yapılabilir.
        
        echo json_encode($db);
        break;

    case 'signup':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            echo json_encode(["success" => false, "message" => "Yalnızca POST isteği kabul edilir."]);
            exit;
        }
        
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input || empty($input['email']) || empty($input['fullName'])) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Eksik veya hatalı bilgi gönderildi."]);
            exit;
        }
        
        $db = read_db();
        
        // E-posta kontrolü (büyük/küçük harf duyarsız)
        $inputEmailLower = mb_strtolower(trim($input['email']), 'UTF-8');
        foreach ($db['members'] as $m) {
            if (isset($m['email']) && mb_strtolower(trim($m['email']), 'UTF-8') === $inputEmailLower) {
                echo json_encode(["success" => false, "message" => "Bu e-posta adresi ile zaten bir başvuru yapılmış."]);
                exit;
            }
        }
        
        // Yeni üyeyi ekle (Site üyeliği yorum ve portal erişimi için doğrudan aktif başlar)
        $input['status'] = 'approved';
        $db['members'][] = $input;
        
        if (save_db($db)) {
            echo json_encode(["success" => true, "message" => "Başvurunuz başarıyla kaydedildi."]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Sunucu hatası: Kayıt yapılamadı."]);
        }
        break;

    case 'login':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            echo json_encode(["success" => false, "message" => "Yalnızca POST isteği kabul edilir."]);
            exit;
        }
        
        $input = json_decode(file_get_contents('php://input'), true);
        $email = isset($input['email']) ? trim($input['email']) : '';
        $password = isset($input['password']) ? $input['password'] : '';
        
        if (empty($email) || empty($password)) {
            echo json_encode(["success" => false, "message" => "Lütfen e-posta ve şifrenizi girin."]);
            exit;
        }
        
        $db = read_db();
        
        // Admin Girişi
        $emailLower = mb_strtolower($email, 'UTF-8');
        $admin_pass = isset($db['admin_password']) ? $db['admin_password'] : 'admin123';
        if ($emailLower === "admin@dernek.org.tr" && $password === $admin_pass) {
            $session = ["email" => "admin@dernek.org.tr", "role" => "admin", "fullName" => "Sistem Yöneticisi"];
            echo json_encode(["success" => true, "role" => "admin", "user" => $session]);
            exit;
        }
        
        // Üye Girişi (büyük/küçük harf duyarsız e-posta kontrolü)
        $found = false;
        foreach ($db['members'] as $m) {
            if (isset($m['email']) && mb_strtolower(trim($m['email']), 'UTF-8') === $emailLower && $m['password'] === $password) {
                if (isset($m['status']) && $m['status'] === 'rejected') {
                    echo json_encode(["success" => false, "message" => "Üyelik başvurunuz yönetim tarafından reddedilmiştir."]);
                    exit;
                }
                $session = [
                    "email" => $m['email'],
                    "role" => "member",
                    "fullName" => $m['fullName'],
                    "memberNo" => isset($m['memberNo']) ? $m['memberNo'] : ''
                ];
                echo json_encode(["success" => true, "role" => "member", "user" => $session]);
                exit;
            }
        }
        
        echo json_encode(["success" => false, "message" => "E-posta adresi veya şifre hatalı."]);
        break;

    case 'save_admin':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            echo json_encode(["success" => false, "message" => "Yalnızca POST isteği kabul edilir."]);
            exit;
        }
        
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Geçersiz veri biçimi."]);
            exit;
        }
        
        if (isset($input['announcements']) && is_array($input['announcements'])) {
            foreach ($input['announcements'] as $idx => $ann) {
                $ann_id = isset($ann['id']) ? $ann['id'] : 'haber';
                if (!empty($ann['image'])) {
                    $input['announcements'][$idx]['image'] = extract_base64_image($ann['image'], $ann_id);
                }
                for ($i = 1; $i <= 7; $i++) {
                    $key = 'image' . $i;
                    if (!empty($ann[$key])) {
                        $input['announcements'][$idx][$key] = extract_base64_image($ann[$key], $ann_id . '-' . $i);
                    }
                }
            }
        }
        if (isset($input['slider_items']) && is_array($input['slider_items'])) {
            foreach ($input['slider_items'] as $idx => $sl) {
                if (!empty($sl['image'])) {
                    $input['slider_items'][$idx]['image'] = extract_base64_image($sl['image'], isset($sl['id']) ? $sl['id'] : 'slider');
                }
            }
        }
        if (isset($input['instagram_posts']) && is_array($input['instagram_posts'])) {
            foreach ($input['instagram_posts'] as $idx => $ig) {
                if (!empty($ig['image'])) {
                    $input['instagram_posts'][$idx]['image'] = extract_base64_image($ig['image'], isset($ig['id']) ? $ig['id'] : 'insta');
                }
            }
        }
        if (isset($input['projects']) && is_array($input['projects'])) {
            foreach ($input['projects'] as $idx => $pr) {
                if (!empty($pr['image'])) {
                    $input['projects'][$idx]['image'] = extract_base64_image($pr['image'], isset($pr['id']) ? $pr['id'] : 'proje');
                }
            }
        }

        // PHP ile veri kaydetme
        $db = read_db();
        
        // Gelen verilerle veritabanını güncelle
        if (isset($input['members'])) $db['members'] = $input['members'];
        if (isset($input['announcements'])) $db['announcements'] = $input['announcements'];
        if (isset($input['comments'])) $db['comments'] = $input['comments'];
        if (isset($input['suggestions'])) $db['suggestions'] = $input['suggestions'];
        if (isset($input['slider_items'])) $db['slider_items'] = $input['slider_items'];
        if (isset($input['instagram_posts'])) $db['instagram_posts'] = $input['instagram_posts'];
        if (isset($input['projects'])) $db['projects'] = $input['projects'];
        if (isset($input['deleted_announcement_ids'])) $db['deleted_announcement_ids'] = $input['deleted_announcement_ids'];
        if (isset($input['deleted_slide_ids'])) $db['deleted_slide_ids'] = $input['deleted_slide_ids'];
        if (isset($input['deleted_comment_ids'])) $db['deleted_comment_ids'] = $input['deleted_comment_ids'];
        if (isset($input['deleted_member_emails'])) $db['deleted_member_emails'] = $input['deleted_member_emails'];
        if (isset($input['admin_password'])) $db['admin_password'] = $input['admin_password'];
        
        if (save_db($db)) {
            $safe_return = $db;
            unset($safe_return['admin_password']);
            echo json_encode(["success" => true, "version" => time(), "savedData" => $safe_return]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Değişiklikler sunucuya kaydedilemedi."]);
        }
        break;

    case 'add_comment':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            echo json_encode(["success" => false, "message" => "Yalnızca POST isteği kabul edilir."]);
            exit;
        }
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input || empty($input['content'])) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Geçersiz yorum verisi."]);
            exit;
        }
        
        $db = read_db();
        if (!isset($db['comments']) || !is_array($db['comments'])) {
            $db['comments'] = [];
        }
        $alreadyExists = false;
        if (!empty($input['id'])) {
            foreach ($db['comments'] as $existingComm) {
                if (isset($existingComm['id']) && $existingComm['id'] === $input['id']) {
                    $alreadyExists = true;
                    break;
                }
            }
        }
        if (!$alreadyExists) {
            $db['comments'][] = $input;
            save_db($db);
        }
        echo json_encode(["success" => true]);
        break;

    case 'add_suggestion':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            exit;
        }
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input) exit;
        
        $db = read_db();
        $db['suggestions'][] = $input;
        save_db($db);
        echo json_encode(["success" => true]);
        break;

    case 'update_profile':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            exit;
        }
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input || empty($input['email'])) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Geçersiz veri."]);
            exit;
        }
        
        $db = read_db();
        $updated = false;
        foreach ($db['members'] as $idx => $m) {
            if ($m['email'] === $input['email']) {
                $db['members'][$idx]['fullName'] = isset($input['fullName']) ? $input['fullName'] : $m['fullName'];
                $db['members'][$idx]['phone'] = isset($input['phone']) ? $input['phone'] : $m['phone'];
                $db['members'][$idx]['education'] = isset($input['education']) ? $input['education'] : $m['education'];
                $db['members'][$idx]['address'] = isset($input['address']) ? $input['address'] : $m['address'];
                if (isset($input['duesDebt'])) {
                    $db['members'][$idx]['duesDebt'] = intval($input['duesDebt']);
                }
                $updated = true;
                break;
            }
        }
        
        if ($updated && save_db($db)) {
            echo json_encode(["success" => true]);
        } else {
            echo json_encode(["success" => false, "message" => "Profil güncellenemedi veya üye bulunamadı."]);
        }
        break;

    default:
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Geçersiz işlem (Action)."]);
        break;
}
