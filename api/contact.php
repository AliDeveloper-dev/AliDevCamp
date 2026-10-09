<?php
/**
 * AliDevCamp — Contact Form Backend Handler
 * Handles contact & quote submissions, sends formatted email to alihusnin498@gmail.com
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed. Use POST.']);
    exit;
}

// Read input (support both application/json and form-urlencoded)
$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);

if (!$data) {
    $data = $_POST;
}

// Extract and sanitize fields
$fullName       = filter_var(trim($data['fullName'] ?? ''), FILTER_SANITIZE_SPECIAL_CHARS);
$businessName   = filter_var(trim($data['businessName'] ?? 'N/A'), FILTER_SANITIZE_SPECIAL_CHARS);
$email          = filter_var(trim($data['email'] ?? ''), FILTER_SANITIZE_EMAIL);
$phone          = filter_var(trim($data['phone'] ?? 'N/A'), FILTER_SANITIZE_SPECIAL_CHARS);
$businessType   = filter_var(trim($data['businessType'] ?? 'N/A'), FILTER_SANITIZE_SPECIAL_CHARS);
$service        = filter_var(trim($data['service'] ?? ''), FILTER_SANITIZE_SPECIAL_CHARS);
$budget         = filter_var(trim($data['budget'] ?? 'Not Specified'), FILTER_SANITIZE_SPECIAL_CHARS);
$contactMethod  = filter_var(trim($data['contactMethod'] ?? 'Any'), FILTER_SANITIZE_SPECIAL_CHARS);
$description    = filter_var(trim($data['description'] ?? ''), FILTER_SANITIZE_SPECIAL_CHARS);

// Basic validation
if (empty($fullName) || empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL) || empty($service) || empty($description)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Please fill in all required fields with a valid email.']);
    exit;
}

// Recipient email
$to = 'alihusnin498@gmail.com';
$subject = "🚀 New Project Quote Request: {$service} from {$fullName}";

// Build HTML email body
$messageBody = "
<!DOCTYPE html>
<html>
<head>
  <meta charset='UTF-8'>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0b0f19; color: #f1f5f9; padding: 20px; }
    .card { background-color: #121826; border: 1px solid #1e293b; border-radius: 8px; max-width: 600px; margin: 0 auto; padding: 24px; }
    h2 { color: #00c8ff; border-bottom: 1px solid #334155; padding-bottom: 12px; margin-top: 0; }
    .field { margin-bottom: 14px; }
    .label { font-size: 12px; text-transform: uppercase; color: #94a3b8; letter-spacing: 0.05em; margin-bottom: 4px; }
    .value { font-size: 15px; color: #f8fafc; font-weight: 500; }
    .desc-box { background: #070a12; border: 1px solid #1e293b; padding: 14px; border-radius: 6px; margin-top: 6px; white-space: pre-wrap; font-size: 14px; }
    .footer { margin-top: 24px; font-size: 12px; color: #64748b; text-align: center; }
  </style>
</head>
<body>
  <div class='card'>
    <h2>AliDevCamp — New Project Inquiry</h2>
    
    <div class='field'>
      <div class='label'>Client Name</div>
      <div class='value'>{$fullName}</div>
    </div>
    
    <div class='field'>
      <div class='label'>Business Name</div>
      <div class='value'>{$businessName} ({$businessType})</div>
    </div>

    <div class='field'>
      <div class='label'>Contact Details</div>
      <div class='value'>Email: <a href='mailto:{$email}' style='color:#00c8ff;'>{$email}</a> | Phone/WhatsApp: {$phone}</div>
    </div>

    <div class='field'>
      <div class='label'>Required Service</div>
      <div class='value' style='color:#00c8ff; font-weight:700;'>{$service}</div>
    </div>

    <div class='field'>
      <div class='label'>Estimated Budget &amp; Preferred Contact</div>
      <div class='value'>Budget: {$budget} | Contact via: {$contactMethod}</div>
    </div>

    <div class='field'>
      <div class='label'>Project Brief / Description</div>
      <div class='desc-box'>{$description}</div>
    </div>

    <div class='footer'>
      Received via AliDevCamp Website Contact Form &bull; IP: " . htmlspecialchars($_SERVER['REMOTE_ADDR'] ?? 'Unknown') . "
    </div>
  </div>
</body>
</html>
";

// Headers
$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'From: AliDevCamp Website <noreply@' . ($_SERVER['SERVER_NAME'] ?? 'alidevcamp.com') . '>',
    'Reply-To: ' . $fullName . ' <' . $email . '>',
    'X-Mailer: PHP/' . phpversion()
];

// Send mail
$mailSent = @mail($to, $subject, $messageBody, implode("\r\n", $headers));

if ($mailSent) {
    echo json_encode([
        'success' => true,
        'message' => 'Thank you! Your quote request has been delivered directly to AliDevCamp.'
    ]);
} else {
    // If mail() is not configured on local server, return success with warning flag
    echo json_encode([
        'success' => true,
        'warning' => 'Form parsed successfully, mail server pending live deployment.',
        'data' => [
            'name' => $fullName,
            'email' => $email,
            'service' => $service
        ]
    ]);
}
