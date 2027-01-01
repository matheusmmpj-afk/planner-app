# Gera faturas de mentira em PDF para testes/pdf.js. Nenhum dado é de verdade. Uso: python3 testes/faz_pdf.py
from reportlab.pdfgen import canvas
from reportlab.lib.pdfencrypt import StandardEncryption
import os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'arquivos')
def novo(n,senha=None):
    c=canvas.Canvas(f'{D}/{n}.pdf',pagesize=(595,842),encrypt=StandardEncryption(senha,ownerPassword='dono',strength=128) if senha else None,invariant=1);c.setFont('Helvetica',8);return c
BR=[('10/11','PAG BOLETO BANCARIO','','','','1.250,40-'),('03/09','LOJA DE MOVEIS04/10','CAMPINAS','','','189,90'),('28/11','SUPERMERCADO EXEMPLO','SAO PAULO','','','1.312,47'),('02/12','POSTO MODELO','OSASCO','','','200,00'),
('05/12','SITE DE FORA','LONDON','12,00','5,4321','65,18'),('06/12','LOJA TROCA','SAO PAULO','','','80,00-'),('15/01','CURSO ONLINE 12/12','SAO PAULO','','','99,00'),('08/12','FARMACIA TESTE','SAO PAULO','','','37,45')]
def bradesco(n,total,senha=None,sep=False):
    c=novo(n,senha);T=c.drawString;R=c.drawRightString
    T(40,800,'FULANO DE TAL');T(330,800,'Total da fatura');T(460,800,'Vencimento');T(330,786,'R$ '+total);T(460,786,'12/01/2027')
    T(40,770,'Pagamento mínimo');T(330,770,'R$ 236,10');T(40,756,'Saldo anterior');R(300,756,'1.250,40')
    T(40,700,'Lançamentos');T(40,686,'Data');T(75,686,'Histórico de Lançamentos');T(215,686,'Cidade');T(280,686,'US$');T(310,686,'Cotação');T(368,686,'R$')
    T(420,686,'Taxas mensais');T(40,672,'FULANO DE TAL');T(150,672,'Cartão 4000 XXXX XXXX 0000');y=658
    for i,(d,h,cid,us,ct,v) in enumerate(BR):
        T(40,y,d);T(75,y,h);T(215,y,cid);R(300,y,us);R(340,y,ct)
        if sep and v.endswith('-'):R(382,y,v[:-1]);T(384,y,'-')
        else:R(382,y,v)
        if i in(1,3):T(420,y,('Rotativo','Parcelamento')[i>1]);R(560,y,('14,99%','1.000,00')[i>1])
        if i==4:R(560,y,'350,00')
        y-=12
    T(75,y,'Total para FULANO DE TAL');R(382,y,total);y-=30
    T(40,y,'Limites');T(40,y-12,'Total');R(200,y-12,'10.000,00');c.save()
bradesco('bradesco','1.824,00',senha='12345');bradesco('bradesco-sinal','1.824,00',sep=True);bradesco('diferente','1.924,00')
c=novo('duas-colunas');T=c.drawString;R=c.drawRightString
T(40,800,'Vencimento: 12/01/2027');T(40,786,'Total desta fatura');R(240,786,'600,00');T(40,700,'Lançamentos: compras e saques');T(320,700,'Lançamentos: compras e saques')
for i,(d,h,v,d2,h2,v2) in enumerate([('01/12','PADARIA UM','10,00','20/12','LIVRARIA CINCO','90,00'),('03/12','MERCADO DOIS','150,00','21/12','CINEMA SEIS','50,00'),('30/12','TINTAS TRES 02/03','300,00','','','')]):
    y=680-i*12;T(40,y,d);T(75,y,h);R(290,y,v)
    if d2:T(320,y,d2);T(355,y,h2);R(570,y,v2)
c.showPage();c.setFont('Helvetica',8);T(40,800,'Compras parceladas - próximas faturas');T(40,780,'30/12');T(75,780,'TINTAS TRES 03/03');R(290,780,'300,00');c.save()
c=novo('por-extenso');T=c.drawString;R=c.drawRightString
T(40,800,'Data de vencimento');T(40,788,'12/01/2027');T(200,800,'Total a pagar');T(200,788,'R$ 75,50')
for i,(d,h,v) in enumerate([('28 DEZ','Café Quatro','R$ 25,50'),('02 JAN','Oficina','R$ 60,00'),('03 JAN','Estorno de Oficina','-R$ 10,00')]):T(40,700-i*14,d);T(100,700-i*14,h);R(400,700-i*14,v)
c.save()
c=novo('vazio');c.rect(50,50,300,300,fill=1);c.save()

# como o aplicativo do Bradesco salva: uma foto da tela, sem texto, com a última linha da página repetida e cortada na seguinte
from PIL import Image,ImageDraw,ImageFont
from reportlab.lib.utils import ImageReader
F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',n)
LI=[('10/12','SALDO ANTERIOR','R$ 1.000,00'),('10/12','PAGTO. POR DEB EM C/C','R$ -700,00'),('08/12','LANCHONETE EXEMPLO','R$ 78,99'),('05/12','LojaModelo','R$ 54,99'),('27/11','POSTO DE TESTE','R$ 98,79'),('24/10','MAGAZINE FICTICIO','R$ 299,95'),('24/10','MAGAZINE FICTICIO','R$ 24,61')]
alt=1500;tela=Image.new('RGB',(2055,2*alt),'white');d=ImageDraw.Draw(tela)
def esc(x,y,s,n=25,cor='black',dir=False):d.text((x,y),s,font=F(n),fill=cor,anchor='rm' if dir else 'lm')
esc(320,120,'Data: 26/12/2026 - 18:42',36);esc(84,250,'Situação do Extrato: Em Aberto',36);esc(152,370,'FULANO DE TAL - CARTAO TESTE');esc(1885,370,'XXXX.XXXX.XXXX.0000',25,'black',True)
for x,s in((128,'Data'),(283,'Histórico'),(1212,'US$'),(1522,'Cotação US$'),(1814,'R$')):esc(x,470,s,22)
for i,(a,b,v) in enumerate(LI):
    y=600+i*143;esc(140,y,a);esc(250,y,b);esc(1373,y,'USD 0,00',25,'black',True);esc(1662,y,'R$ 0,00',25,'black',True);esc(1919,y,v,25,'#e00000' if '-' in v else '#2f62f0',True);d.line((95,y+36,1919,y+36),fill='black',width=2)
esc(94,y+130,'Total para: FULANO DE TAL');esc(1910,y+130,'R$ 857,33',25,'black',True)
c=canvas.Canvas(f'{D}/foto.pdf',pagesize=(2055,alt),invariant=1)
for topo in(0,y-20):c.drawImage(ImageReader(tela.crop((0,topo,2055,topo+alt if topo else y+45)).convert('P')),0,alt-(alt if topo else y+45));c.showPage()
c.save()
