<?php
$_SERVER['REMOTE_ADDR']='127.0.0.1'; define('APP_CLI',true); define('PUBLIC_DIR',$argv[1]); require $argv[1].'/app/bootstrap.php';
$pdo=db();
create_admin("demo","Demo User",$argv[2]);
$h=fn($n)=>gmdate('Y-m-d H:i:s',time()-(int)($n*3600));
$T=[
['Carla Prado','carla.prado@example.com','+1 555-0101','Sample Clinic','Nadie en recepción puede iniciar sesión','access','urgent','windows','phone','es','new',1.2,[['customer','','Buenos días. Desde las 8:00 nadie en recepción puede iniciar sesión en Microsoft 365. Aparece "Su cuenta está bloqueada" en los tres equipos.',1.2]]],
['Andrew Miller','andrew.miller@example.com','+1 555-0102','Example Group','Invoice email with a strange link','security','high','web','email','en','open',26,[['customer','','Our accountant got an invoice from a supplier, but the address looks slightly wrong. Nobody has clicked the link yet.',26],['staff','Demo User','Thanks, Andrew. Please don\'t open or forward it. Save the email as a file and keep it in the inbox so I can read its headers.',22],['note','Demo User','Lookalike domain, DMARC fails. Run it through the Email Header Appliance and attach the report.',21.5],['customer','','Done. The file is saved.',20]]],
['Sophie Lane','sophie.lane@example.com','+1 555-0103','Sample Studio','Teams shows an old channel list','m365','normal','windows','email','en','waiting',50,[['customer','','Two people still see channels we deleted last week.',50],['staff','Demo User','Hi Sophie. Does the web version of Teams show the same old list for them?',44]]],
['Mark Weber','mark.weber@example.com','','Example Parts','New user for accounting','access','low','web','email','en','new',5,[['customer','','Please create an account for our new accounting colleague. Read-only access to the shared files.',5]]],
['Laura Quintero','laura.quintero@example.com','+1 555-0105','Colegio Ejemplo','La VPN se desconecta cada hora','network','normal','windows','email','es','open',72,[['customer','','La VPN se desconecta más o menos cada hora desde casa.',72],['staff','Demo User','Gracias, Laura. ¿Ocurre también con el cable de red, o solo con wifi?',70]]],
['Peter Collins','peter.collins@example.com','+1 555-0106','Sample Logistics','Backup report shows a warning','server','high','server','email','en','waiting',30,[['customer','','Last night\'s server backup finished "with warnings". Is our data safe?',30],['staff','Demo User','The files were backed up. The warning is about low free space on the backup disk. May I remove copies older than 90 days?',27]]],
['Diana Rivers','diana.rivers@example.com','+1 555-0107','Example Builders','Laptop is very slow after an update','computer','normal','windows','phone','en','resolved',140,[['customer','','My laptop takes ten minutes to start since Friday.',140],['staff','Demo User','A startup program was stuck after the update. It is removed now. Please restart and tell me how it goes.',130],['customer','','Much better, thank you.',120]]],
['Tom Baker','tom.baker@example.com','+1 555-0108','Example Foods','Shared mailbox missing in Outlook','email','normal','windows','email','en','closed',300,[['customer','','The orders mailbox disappeared from my Outlook.',300],['staff','Demo User','Your access had been removed by mistake. It is back: close Outlook and open it again.',250]]],
];
$codes=['RC-DEM2A7','RC-DEM4K9','RC-DEM5R3','RC-DEM6T8','RC-DEM7W4','RC-DEM8X6','RC-DEM9C5','RC-DEM3H2'];
foreach($T as $i=>$t){$last=end($t[12])[3];
 $pdo->prepare('INSERT INTO tickets (number,access_key,name,email,phone,company,subject,category,priority,device,contact_pref,lang,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
 ->execute([$codes[$i],'sample-link-only',$t[0],$t[1],$t[2],$t[3],$t[4],$t[5],$t[6],$t[7],$t[8],$t[9],$t[10],$h($t[11]),$h($last)]);$id=$pdo->lastInsertId();
 foreach($t[12] as $m)$pdo->prepare('INSERT INTO ticket_messages (ticket_id,author_type,author_name,body,created_at) VALUES (?,?,?,?,?)')->execute([$id,$m[0],$m[1]?:$t[0],$m[2],$h($m[3])]);}
$M=[['Tom Baker','tom.baker@example.com','+1 555-0108','Example Foods','other','Thank you for the quick help with the shared mailbox.','en',1,200],
['Nadia Roy','nadia.roy@example.com','','Sample Company','tools','Does ClientDocs work for a team of twelve people?','en',0,28],
['Julián Vega','julian.vega@example.com','+1 555-0111','Notaría Muestra','consulting','Queremos revisar la seguridad de nuestro Microsoft 365. ¿Podemos hablar esta semana?','es',0,7],
['Rebecca Hall','rebecca.hall@example.com','+1 555-0112','Sample Recruiting','role','We have a systems administrator role that may fit you. Are you free for a call?','en',0,2]];
foreach($M as $m)$pdo->prepare('INSERT INTO contact_messages (name,email,phone,company,topic,message,lang,handled,created_at) VALUES (?,?,?,?,?,?,?,?,?)')->execute([$m[0],$m[1],$m[2],$m[3],$m[4],$m[5],$m[6],$m[7],$h($m[8])]);
echo "seeded\n";
