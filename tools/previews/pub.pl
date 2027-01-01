use strict;use MIME::Base64;my($src,$dir,$pubjs,$out)=@ARGV;
sub rd{open my $f,'<:raw',$_[0] or die "$_[0]: $!";local $/;<$f>}
sub js{my $s=shift;$s=~s/\\/\\\\/g;$s=~s/"/\\"/g;$s=~s/\r//g;$s=~s/\n/\\n/g;$s=~s/\t/ /g;$s=~s{</}{<\\/}g;$s=~s/<!--/<\\!--/g;"\"$s\""}
my %mt=(jpg=>'image/jpeg',png=>'image/png',webp=>'image/webp',woff2=>'font/woff2',pdf=>'application/pdf',vcf=>'text/vcard');
sub uri{my $p=shift;my($e)=$p=~/(\w+)$/;"data:$mt{$e};base64,".encode_base64(rd("$src/$p"),'')}
my(%f,@pg);$f{'Ralph_Castillo_Resume.pdf'}++;$f{'Ralph_Castillo.vcf'}++;
my @p=('/','/contact.php','/support.php','/remote-support.php','/privacy.php','/helpdesk/','/helpdesk/status.php','/helpdesk/ticket.php');
for my $l(qw(en es)){my $i=0;for my $p(@p){my $h=rd("$dir/$l$i.html");$i++;
 my($t)=$h=~m{<title>(.*?)</title>}s;$t=~s/&amp;/&/g;$t=~s/&#0?39;/'/g;my($hl)=$h=~/<html lang="(\w+)"/;my($c)=$h=~/data-chars="([^"]*)"/;my($b)=$h=~m{<body[^>]*>(.*)</body>}s;die "$l$p" unless $b;
 $b=~s{<script.*?</script>}{}gs;$b=~s/<input[^>]*_csrf[^>]*>//g;$b=~s/ srcset="[^"]*"//g;$b=~s/ sizes="[^"]*"//g;$b=~s{http://(localhost|127\.0\.0\.1):\d+}{https://ralphcastillo.com}g;
 if($p eq '/'){$b=~s{(href|src)="(?!https?:|mailto:|tel:|data:|/|#|")}{$1="/}g}
 $f{$1}++ while $b=~m{src="/(img/[^"?]+)"}g;
 push @pg,js("$l$p").':{t:'.js($t).',l:"'.$hl.'",c:'.js($c//'').',b:'.js($b).'}'}}
my $fix=sub{my $c=rd("$src/$_[0]");$c=~s{url\((["']?)(?:\.\./)?((?:fonts|img)/[^)"']+)\1\)}{'url("'.uri($2).'")'}ge;$c};
my $A=join ',',map{my($e)=/(\w+)$/;js($_).':["'.$mt{$e}.'","'.encode_base64(rd("$src/$_"),'').'"]'}sort keys %f;
my $j='var A={'.$A.'};var P={'.join(',',@pg).'};function siteJs(){'.rd("$src/js/site.js").'}function homeJs(){'.rd("$src/script.js").'}'.rd($pubjs);$j=~s{</script}{<\\/script}g;
open my $o,'>:raw',$out or die;
print $o '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Ralph Castillo</title><link rel="icon" href="'.uri('img/favicon.png').'"><style>'.$fix->('style.css').$fix->('css/chat.css').'.pv{margin-top:20px}</style><style id="inner">'.$fix->('css/site.css').'</style></head><body><noscript>Please turn on JavaScript to open this preview.</noscript><script>'.$j.'</script></body></html>';
print "website preview: ",scalar(@pg)," pages, ",scalar(keys %f)," files\n";
