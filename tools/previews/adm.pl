use strict;use MIME::Base64;my($src,$dir,$admjs,$out)=@ARGV;
sub rd{open my $f,'<:raw',$_[0] or die "$_[0]: $!";local $/;<$f>}
sub js{my $s=shift;$s=~s/\\/\\\\/g;$s=~s/"/\\"/g;$s=~s/\r//g;$s=~s/\n/\\n/g;$s=~s/\t/\\t/g;$s=~s{</}{<\\/}g;$s=~s/<!--/<\\!--/g;"\"$s\""}
my %mt=(jpg=>'image/jpeg',png=>'image/png',webp=>'image/webp',woff2=>'font/woff2');
sub uri{my $p=shift;my($e)=$p=~/(\w+)$/;"data:$mt{$e};base64,".encode_base64(rd("$src/$p"),'')}
my(@P,%I,$dj);
for my $n(qw(login setup tickets t1 t2 t3 t4 t5 t6 t7 t8 messages account health dashboard)){my $h=rd("$dir/$n.html");my($t)=$h=~m{<title>(.*?)</title>}s;$t=~s/&amp;/&/g;my($b)=$h=~m{<body[^>]*>(.*)</body>}s or die $n;
 if($n eq 'dashboard'){$b=~s{<script data-font-base[^>]*>(.*)</script>\s*<script src="[^"]*dashboard\.js[^"]*"></script>}{}s or die 'dj';$dj=$1;$b=~s{ src="/admin/tool[^"]*"}{}g}
 $b=~s/<input[^>]*_csrf[^>]*>//g;$b=~s{http://(localhost|127\.0\.0\.1):\d+}{https://ralphcastillo.com}g;
 $b=~s{[A-Z]:\\Users[^<]*?app/data}{/home/site/app/data}g;$b=~s{opened on (localhost|127\.0\.0\.1)}{opened on a test address};
 $I{$1}++ while $b=~m{/img/([\w-]+\.\w+)}g;push @P,"$n:{t:".js($t).",b:".js($b)."}"}
$I{'face.png'}++;
$dj=~s{(\.replace\(/'/g, ''\);)}{.replace(/'/g, '').replace(/\\/fonts\\/([\\w-]+\\.woff2)/g, function(m){ return PVA(m); });} or die 'theme';
$dj=~s{(['"])/img/face\.png\1}{PVA('/img/face.png')}g or die 'logo';
$dj.="\n".rd("$src/js/dashboard.js");
my $css=join "\n",map{rd("$src/$_.css")}qw(style css/site css/admin css/dashboard);$css=~s{url\((["']?)(?:\.\./)?(fonts|img)/}{url($1/$2/}g;
$I{$1}++ while $css=~m{/img/([\w-]+\.\w+)}g;
my %F;my $fs=$css.$dj.join("",map{rd("$dir/$_.html")}qw(dashboard ircc eha));$F{$1}++ while $fs=~m{([\w-]+\.woff2)}g;
$css.='.pv-bar{display:flex;justify-content:center;align-items:center;gap:14px;padding:6px 14px;background:#39c6e0;color:#06131b;font-size:.95rem;font-weight:600;flex:none}.pv-bar button{font:inherit;color:inherit;background:none;border:2px solid currentColor;padding:4px 12px;min-height:36px;cursor:pointer}.pv-tip{position:fixed;z-index:99;left:50%;bottom:26px;transform:translateX(-50%);max-width:90vw;background:#06131b;color:#fff;padding:14px 20px;font-weight:600}.pv-dash{display:contents}[hidden]{display:none!important}.pv-bar~div .msg-card{scroll-margin-top:110px}';
my $m=sub{my($d,$h)=@_;join ',',map{js($_).':"'.uri("$d/$_").'"'}sort keys %$h};
my $all='var F={'.$m->('fonts',\%F).'};var I={'.$m->('img',\%I).'};var CSS='.js($css).';var P={'.join(',',@P).'};var TOOLS={ircc:'.js(rd("$dir/ircc.html")).',eha:'.js(rd("$dir/eha.html")).'};function siteJs(){'.rd("$src/js/site.js").'}window.dashJs=function(PVA){'.$dj.'};';
$all=~s{(localhost|127\.0\.0\.1):\d+}{ralphcastillo.com}g;
$all=~s{</script}{<\\/script}g;
open my $o,'>:raw',$out or die;
print $o '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Admin preview</title><link rel="icon" href="'.uri('img/favicon.png').'"></head><body class="admin"><noscript>Please turn on JavaScript to open this preview.</noscript><script>'.$all.rd($admjs).'</script></body></html>';
print "admin preview: ",scalar(@P)," pages; images ",join(' ',sort keys %I),"; fonts ",join(' ',sort keys %F),"\n";
