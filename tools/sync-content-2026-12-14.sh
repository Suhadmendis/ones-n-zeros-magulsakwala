#!/usr/bin/env bash
# One-off: sync the 2026-12-14 content changes into the live DB.
# Needs the SSH tunnel open in another tab:
#   ssh -N -L 3307:localhost:3306 magulsak@209.42.255.1
# Run from the repo root:  bash tools/sync-content-2026-12-14.sh
# Safe to run more than once. Delete this file afterwards.
set -e
cd "$(dirname "$0")/.."

run() { php tools/db.php sql "$1" > /dev/null && echo "  ✓ $2"; }

echo "Syncing content…"
run "UPDATE content SET content_en='Welcome!' WHERE page='home' AND section='welcome' AND \`key\`='greeting'" "home.welcome.greeting → Welcome!"
run "INSERT INTO content (page, section, \`key\`, content_en, content_si) VALUES ('home','members','contact_prompt','Have a question first? Call our team:','මුලින්ම ප්‍රශ්නයක් තිබේද? අපගේ කණ්ඩායම අමතන්න:') ON DUPLICATE KEY UPDATE content_en=VALUES(content_en), content_si=VALUES(content_si)" "home.members.contact_prompt"
run "INSERT INTO content (page, section, \`key\`, content_en, content_si) VALUES ('contact-faq','contact','call_cta','Call','අමතන්න') ON DUPLICATE KEY UPDATE content_en=VALUES(content_en), content_si=VALUES(content_si)" "contact-faq.contact.call_cta"
run "INSERT INTO content (page, section, \`key\`, content_en, content_si) VALUES ('footer','brand','credit','Designed & developed by','නිර්මාණය හා සංවර්ධනය:') ON DUPLICATE KEY UPDATE content_en=VALUES(content_en), content_si=VALUES(content_si)" "footer.brand.credit"
run "INSERT INTO content (page, section, \`key\`, content_en, content_si) VALUES ('global','whatsapp','button_label','Chat on WhatsApp','WhatsApp හරහා කතා කරන්න') ON DUPLICATE KEY UPDATE content_en=VALUES(content_en), content_si=VALUES(content_si)" "global.whatsapp.button_label"
run "INSERT INTO content (page, section, \`key\`, content_en, content_si) VALUES ('global','whatsapp','prefill_message','Hi Magul Sakwala, I''d like to know more about your service.','ආයුබෝවන් මඟුල් සක්වළ, ඔබගේ සේවාව ගැන තව දැනගැනීමට කැමතියි.') ON DUPLICATE KEY UPDATE content_en=VALUES(content_en), content_si=VALUES(content_si)" "global.whatsapp.prefill_message"

echo
echo "Check (should show 6 rows):"
php tools/db.php sql "SELECT page, section, \`key\`, content_en FROM content WHERE (page,section,\`key\`) IN (('home','welcome','greeting'),('home','members','contact_prompt'),('contact-faq','contact','call_cta'),('footer','brand','credit'),('global','whatsapp','button_label'),('global','whatsapp','prefill_message'))"
