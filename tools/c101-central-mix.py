# Generates src/_includes/c101-central-mix.svg (run: python3 tools/c101-central-mix.py src/_includes/c101-central-mix.svg) — original, brand-neutral vector.
# Truck proportions measured from a side-elevation photo of a conventional rear-discharge
# ready-mix truck (skEYEwatch article), mirrored so the truck faces the jobsite (right).
# Photo pixel (rx, ry) -> scene: x = 1390 - (rx-75)*K, y = 600 - (455-ry)*K, K = 540/1155.
import math, sys
K = 540/1155
X = lambda rx: round(1390-(rx-75)*K, 1)
Y = lambda ry: round(600-(455-ry)*K, 1)
o = []
a = o.append
def P(pts): return 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + 'Z'

# ---------- ground ----------
a('<g class="gnd"><path class="f-ground" d="M0 600H1440V720H0z"/><path class="f-road" d="M0 600H1440V612H0z"/>'
  '<path class="s-mut" d="M24 660H1410" stroke-dasharray="22 16" stroke-width="3"/></g>')

# ---------- 1. aggregate bins ----------
g = ['<g id="c-agg">']
for i, x0 in enumerate([44, 140, 236]):
    g.append(f'<path class="f-s2 s-ink" d="M{x0} 470H{x0+92}V522L{x0+66} 548H{x0+26}L{x0} 522Z"/>')
    g.append(f'<path class="f-s3 s-ink" d="M{x0+26} 548H{x0+66}V556H{x0+26}z"/>')
    fill = 'f-sand' if i == 0 else 'f-grav'
    g.append(f'<path class="{fill} s-ink" d="M{x0+2} 470C{x0+20} 446 {x0+34} 440 {x0+46} 440S{x0+74} 448 {x0+90} 470Z"/>')
    dots = ''.join(f'<circle cx="{x0+14+(j*11)%66}" cy="{462-(j*7)%18}" r="{1.6 if i==0 else 2.6}"/>' for j in range(10))
    g.append(f'<g class="f-ink" opacity=".35">{dots}</g>')
    g.append(f'<path class="s-frame" d="M{x0+8} 522V600M{x0+84} 522V600" stroke-width="4"/>')
g.append('<path class="f-s3 s-ink" d="M40 556H336V566H40z"/>')  # feeder belt
g.append('</g>')
o += g

# ---------- 2. binder silos (behind conveyor) ----------
g = ['<g id="c-silos">']
for cx in (430, 556):
    w = 46
    g.append(f'<path class="s-frame" d="M{cx-38} 404L{cx-44} 600M{cx+38} 404L{cx+44} 600M{cx-40} 470L{cx+42} 560M{cx+40} 470L{cx-42} 560" stroke-width="4" fill="none"/>')
    g.append(f'<path fill="url(#c-gcyl)" class="s-ink" d="M{cx-w} 128Q{cx} 104 {cx+w} 128V390L{cx+8} 438H{cx-8}L{cx-w} 390Z"/>')
    g.append(f'<path class="s-ink" fill="none" d="M{cx-w} 190Q{cx} 200 {cx+w} 190M{cx-w} 262Q{cx} 272 {cx+w} 262M{cx-w} 334Q{cx} 344 {cx+w} 334M{cx-w} 390Q{cx} 400 {cx+w} 390" opacity=".55"/>')
    g.append(f'<path class="f-s3 s-ink" d="M{cx-10} 104h20v12h-20z"/>')  # dust collector
    g.append(f'<path class="s-frame" d="M{cx+w+6} 130V390" stroke-width="2"/>' + ''.join(f'<path class="s-frame" d="M{cx+w+2} {y}h8" stroke-width="1.5"/>' for y in range(140, 390, 14)))
    g.append(f'<text class="t-tag" x="{cx}" y="236" text-anchor="middle">BINDER</text>')
g.append('</g>')
o += g

# ---------- screw conveyors silo -> binder weigh hopper ----------
o.append('<g id="c-screw" class="s-ink">'
         '<path class="f-s2" d="M424 440L816 214l6 10L430 450z"/><path class="f-s2" d="M550 440L826 238l6 10L556 450z"/>'
         '<path class="f-s3" d="M420 438h20v16h-20zM546 438h20v16h-20z"/></g>')

# ---------- plant tower ----------
g = ['<g id="c-tower">']
g.append('<path class="s-frame" fill="none" stroke-width="7" d="M656 150V600M986 150V600"/>')
g.append('<path class="s-frame" fill="none" stroke-width="3" d="M656 380L986 380M656 380L700 600M986 380L942 600"/>')
g.append('<path class="f-s3 s-ink" d="M640 150H1000V160H640z"/>')
g.append('<path class="s-frame" fill="none" stroke-width="2" d="M640 132H1000M650 132V150M700 132V150M750 132V150M800 132V150M850 132V150M900 132V150M950 132V150M996 132V150"/>')
# aggregate weigh hopper on load cells
g.append('<path class="f-s1 s-ink" d="M688 172H796V218L760 250H724L688 218Z"/>')
g.append('<path class="f-ink" d="M694 162h10v10h-10zM780 162h10v10h-10z"/>')
# binder weigh hopper
g.append('<path class="f-s1 s-ink" d="M808 178H882V214L856 238H834L808 214Z"/>')
g.append('<path class="f-ink" d="M814 168h10v10h-10zM866 168h10v10h-10z"/>')
# gathering chute to the mixer's charging end
g.append('<path class="f-s2 s-ink" d="M724 250H760L756 262 760 262 738 292 722 286Z"/><path class="f-s2 s-ink" d="M834 238H856L770 290 758 282Z"/>')
# cradle for the tilting drum
g.append('<path class="f-frame s-ink" d="M770 326h14v54h-14zM838 326h14v54h-14z"/><path class="s-frame" stroke-width="5" d="M700 380H930"/>')
g.append('</g>')
o += g

# ---------- tilting-drum central mixer ----------
def cone_drum(p0, p1, prof, cls, gid):
    (x0, y0), (x1, y1) = p0, p1
    L = math.hypot(x1-x0, y1-y0); ux, uy = (x1-x0)/L, (y1-y0)/L; nx, ny = -uy, ux
    top = [(x0+ux*u*L+nx*r, y0+uy*u*L+ny*r) for u, r in prof]
    bot = [(x0+ux*u*L-nx*r, y0+uy*u*L-ny*r) for u, r in reversed(prof)]
    return f'<path id="{gid}" class="{cls}" fill="url(#c-gdrum)" d="{P(top+bot)}"/>', (ux, uy, nx, ny, L)

d, (ux, uy, nx, ny, L) = cone_drum((716, 296), (878, 346), [(0, 22), (.12, 34), (.46, 46), (.62, 44), (.9, 26), (1, 21)], 's-ink', 'c-cmix')
o.append('<g id="c-centralmix">' + d)
for u in (.3, .46, .62):
    cx, cy = 716+ux*u*L, 296+uy*u*L; r = 46 if u == .46 else 42
    o.append(f'<path class="s-ink" fill="none" opacity=".5" d="M{cx+nx*r:.1f} {cy+ny*r:.1f}Q{cx+ux*7:.1f} {cy+uy*7:.1f} {cx-nx*r:.1f} {cy-ny*r:.1f}"/>')
o.append('<circle class="f-frame s-ink" cx="811" cy="326" r="9"/>')  # trunnion
o.append('<path class="f-s2 s-ink" d="M872 352L894 360 892 396 878 396 868 364Z"/>')  # discharge collector to truck hopper
o.append('</g>')

# ---------- 4. water and admixtures ----------
o.append('<g id="c-water">'
         '<path class="s-frame" fill="none" stroke-width="4" d="M986 236H1126M986 296L1110 236"/>'
         '<path class="f-s3 s-ink" d="M986 232H1130V240H986z"/>'
         '<path fill="url(#c-gcyl)" class="s-ink" d="M1004 158Q1034 146 1064 158V232H1004Z"/>'
         '<path class="f-water s-ink" opacity=".8" d="M1006 186H1062V230H1006z"/>'
         '<path class="f-s1 s-ink" d="M1078 196h14v36h-14zM1098 204h14v28h-14z"/><path class="f-ink" d="M1078 214h14v2h-14zM1098 220h14v2h-14z"/>'
         '<path class="s-pipe" fill="none" d="M1034 240V262H952V300H900M1085 240V262M1105 240V262"/>'
         '<circle class="f-s1 s-ink" cx="968" cy="262" r="9"/><path class="s-ink" d="M968 262l5 -5"/>'
         '</g>')

# ---------- conveyor (in front of silos) ----------
g = ['<g id="c-conv">']
x0, y0, x1, y1 = 300, 560, 714, 176
g.append(f'<path class="f-s2 s-ink" d="M{x0} {y0}L{x1} {y1}L{x1+8} {y1+9}L{x0+10} {y0+10}Z"/>')
n = 14
for i in range(n+1):
    t = i/n; px, py = x0+(x1-x0)*t, y0+(y1-y0)*t
    g.append(f'<path class="s-ink" d="M{px+4:.1f} {py+4:.1f}l{(8 if i%2 else -8)} 10" opacity=".6"/>')
for t, gx in ((.25, 0), (.55, 0)):
    px, py = x0+(x1-x0)*t, y0+(y1-y0)*t
    g.append(f'<path class="s-frame" stroke-width="4" d="M{px+6:.1f} {py+10:.1f}V600"/>')
g.append(f'<path class="f-s3 s-ink" d="M{x1-4} {y1-10}h26v10h-26z"/>')  # head pulley housing
g.append('</g>')
o += g

# ---------- 6. conventional rear-discharge truck mixer (faces right) ----------
T = ['<g id="c-truck">']
T.append('<ellipse class="f-shadow" cx="1120" cy="603" rx="290" ry="9"/>')
# wheels: front steer axle, tandem drive axles
for rx in (243, 843, 1007):
    cx, cy, r = X(rx), Y(380), round(75*K, 1)
    T.append(f'<circle class="f-dark" cx="{cx}" cy="{cy}" r="{r}"/><circle class="f-s2 s-ink" cx="{cx}" cy="{cy}" r="{round(r*.56,1)}"/><circle class="f-s3" cx="{cx}" cy="{cy}" r="{round(r*.2,1)}"/>')
# frame rails and rear bumper
T.append(f'<path class="f-frame s-ink" d="M{X(1180)} {Y(300)}H{X(120)}V{Y(330)}H{X(1180)}Z"/>')
T.append(f'<path class="f-dark s-ink" d="M{X(1230)} {Y(330)}H{X(1140)}V{Y(352)}H{X(1230)}Z"/>')
# fuel tank, battery / hydraulic box
T.append(f'<rect class="f-s1 s-ink" x="{X(490)}" y="{Y(332)}" width="{X(360)-X(490)}" height="{Y(395)-Y(332)}" rx="6"/>')
T.append(f'<path class="f-s2 s-ink" d="M{X(740)} {Y(332)}H{X(520)}V{Y(392)}H{X(740)}Z"/>')
# front pedestal (drive end) and rear pedestal
T.append(f'<path class="f-frame s-ink" d="M{X(690)} {Y(300)}H{X(570)}L{X(600)} {Y(138)}H{X(650)}Z"/>')
T.append(f'<path class="f-frame s-ink" d="M{X(1160)} {Y(300)}H{X(1070)}L{X(1080)} {Y(60)}H{X(1150)}Z"/>')
# water tank + air tank behind the cab
T.append(f'<circle class="f-s1 s-ink" cx="{X(512)}" cy="{Y(262)}" r="{round(36*K,1)}"/>')
T.append(f'<path class="s-ink" fill="none" opacity=".6" d="M{X(512)-16.8} {Y(262)}H{X(512)+16.8}"/>')
T.append(f'<circle class="f-s2 s-ink" cx="{X(578)}" cy="{Y(236)}" r="{round(22*K,1)}"/>')
# drum: inclined, rear-high, widest ~60% of the way back, tapering to the rear opening
p_head, p_open = (X(632), Y(196)), (X(1120), Y(122))
d, (ux, uy, nx, ny, L) = cone_drum(p_head, p_open, [(0, 30), (.06, 38), (.42, 66), (.58, 67), (.86, 46), (.96, 38), (1, 36)], 's-ink', 'c-drum')
T.append(d)
for u in (.18, .34, .5, .66, .8):  # spiral fin seams seen through the shell
    cx, cy = p_head[0]+ux*u*L, p_head[1]+uy*u*L
    prof = [(0, 30), (.06, 38), (.42, 66), (.58, 67), (.86, 46), (.96, 38), (1, 36)]
    r = next(r1 + (r2-r1)*(u-u1)/(u2-u1) for (u1, r1), (u2, r2) in zip(prof, prof[1:]) if u1 <= u <= u2) - 2
    T.append(f'<path class="s-ink" fill="none" opacity=".45" d="M{cx+nx*r:.1f} {cy+ny*r:.1f}Q{cx-ux*22:.1f} {cy-uy*22:.1f} {cx-nx*r:.1f} {cy-ny*r:.1f}"/>')
# roller track ring near the rear, rollers on the rear pedestal
u = .84; cx, cy = p_head[0]+ux*u*L, p_head[1]+uy*u*L; r = 49
T.append(f'<path class="f-s3 s-ink" d="M{cx+nx*r:.1f} {cy+ny*r:.1f}L{cx+nx*r+ux*7:.1f} {cy+ny*r+uy*7:.1f}L{cx-nx*r+ux*7:.1f} {cy-ny*r+uy*7:.1f}L{cx-nx*r:.1f} {cy-ny*r:.1f}Z"/>')
T.append(f'<circle class="f-dark" cx="{cx+ux*3-nx*(r+5):.1f}" cy="{cy+uy*3-ny*(r+5):.1f}" r="5"/>')
# drive end: gearbox on the front pedestal
T.append(f'<path class="f-dark s-ink" d="M{X(600)} {Y(150)}H{X(640)}V{Y(238)}H{X(600)}Z"/><circle class="f-s3 s-ink" cx="{X(620)}" cy="{Y(194)}" r="7"/>')
# charge hopper, collector chute, folded discharge chute
T.append(f'<path class="f-s1 s-ink" d="M{X(1205)} {Y(22)}H{X(1105)}L{X(1128)} {Y(108)}H{X(1162)}Z"/>')
T.append(f'<path class="f-s3 s-ink" d="M{X(1205)} {Y(16)}H{X(1105)}V{Y(26)}H{X(1205)}Z"/>')
T.append(f'<path class="f-s2 s-ink" d="M{X(1125)} {Y(150)}L{X(1165)} {Y(150)}L{X(1150)} {Y(205)}L{X(1125)} {Y(200)}Z"/>')
T.append(f'<path class="f-s1 s-ink" d="M{X(1140)} {Y(196)}L{X(1290)} {Y(232)}L{X(1294)} {Y(252)}L{X(1146)} {Y(218)}Z"/>')
T.append(f'<path class="f-s2 s-ink" d="M{X(1150)} {Y(222)}L{X(1284)} {Y(256)}L{X(1286)} {Y(270)}L{X(1154)} {Y(238)}Z"/>')
T.append(f'<path class="s-frame" stroke-width="2.5" d="M{X(1150)} {Y(296)}L{X(1230)} {Y(250)}"/>')  # chute lift ram
# ladder up the rear pedestal to the hopper
T.append(f'<path class="s-ink" stroke-width="2" fill="none" d="M{X(1076)} {Y(296)}L{X(1082)} {Y(40)}M{X(1104)} {Y(296)}L{X(1110)} {Y(40)}"/>')
T.append('<g class="s-ink" stroke-width="1.6">' + ''.join(f'<path d="M{X(1078+(i*.12))} {Y(286-i*24)}H{X(1106+(i*.12))}"/>' for i in range(11)) + '</g>')
# cab (conventional, separate long hood), exhaust stack
T.append(f'<path class="f-cab s-ink" d="M{X(470)} {Y(300)}V{Y(96)}H{X(330)}L{X(318)} {Y(198)}V{Y(300)}Z"/>')
T.append(f'<path class="f-glass s-ink" d="M{X(440)} {Y(118)}H{X(345)}L{X(338)} {Y(192)}H{X(440)}Z"/>')
T.append(f'<path class="s-ink" fill="none" d="M{X(460)} {Y(110)}V{Y(292)}M{X(328)} {Y(292)}V{Y(205)}"/><path class="f-dark" d="M{X(372)} {Y(232)}h6v3h-6z"/>')
fx, fr = X(243), round(75*K, 1)+7
T.append(f'<path class="f-dark" d="M{fx+fr} {Y(332)}A{fr} {fr} 0 0 0 {fx-fr} {Y(332)}Z"/>')  # front wheel well
T.append(f'<path class="f-cab s-ink" d="M{X(318)} {Y(198)}L{X(130)} {Y(212)}Q{X(112)} {Y(216)} {X(112)} {Y(236)}V{Y(330)}H{fx+fr}A{fr} {fr} 0 0 0 {fx-fr} {Y(330)}L{X(318)} {Y(300)}Z"/>')
T.append(f'<path class="f-s2 s-ink" d="M{X(124)} {Y(226)}H{X(110)}V{Y(328)}H{X(124)}Z"/>')  # grille
T.append(f'<path class="s-ink" opacity=".55" fill="none" d="M{X(150)} {Y(216)}L{X(300)} {Y(203)}"/>')
T.append(f'<path class="f-dark" d="M{X(300)} {Y(225)}h-14v4h14zM{X(300)} {Y(233)}h-14v4h14z"/>')  # hood vents
T.append(f'<path class="f-s3 s-ink" d="M{X(120)} {Y(332)}H{X(72)}V{Y(362)}H{X(120)}Z"/>')  # bumper
T.append(f'<path class="f-s2 s-ink" d="M{X(482)} {Y(300)}V{Y(48)}Q{X(482)} {Y(36)} {X(470)} {Y(36)}V{Y(46)}Q{X(474)} {Y(46)} {X(474)} {Y(52)}V{Y(300)}Z"/>')
# mirror
T.append(f'<path class="s-ink" stroke-width="2" d="M{X(318)} {Y(150)}L{X(300)} {Y(132)}"/><path class="f-dark" d="M{X(306)} {Y(110)}h-6v26h6z"/>')
T.append(f'<path class="f-dark" d="M{X(1122)} {Y(336)}h5v{round((Y(430)-Y(336)),1)}h-5z"/>')  # mud flap
T.append('</g>')
o += T

# ---------- delivery arrow ----------
o.append('<g id="c-out" class="s-forest"><path d="M1290 690H1420" stroke-width="3"/><path class="f-forest" d="M1420 690l-14 -8v16z"/>'
         '<text class="t-sm" x="1420" y="680" text-anchor="end">TO THE JOBSITE</text></g>')

# ---------- callouts ----------
calls = [  # n, marker x, y, title, sub, leader end
    (1, 60, 392, 'Store aggregates', 'Sand and coarse aggregate', (150, 448)),
    (2, 360, 52, 'Store binders', 'Cement and other binders', (430, 112)),
    (3, 690, 64, 'Weigh each batch', 'Calibrated scales; weights recorded', (742, 176)),
    (4, 1010, 70, 'Meter water and admixtures', 'Measured, then recorded', (1034, 152)),
    (5, 1012, 316, 'Mix at the plant', 'Tilting-drum mixer', (872, 330)),
    (6, 1150, 360, 'Load and haul', 'Drum turns slowly on the way', (1060, 420)),
]
L1 = ['<g id="c-labels" aria-hidden="true">']
for n, x, y, t, s, (ex, ey) in calls:
    L1.append(f'<path class="s-lead" fill="none" d="M{x} {y+16}V{y+22}L{ex} {ey}"/><circle class="f-ink" cx="{ex}" cy="{ey}" r="3.5"/>' if n not in (5, 6) else
              f'<path class="s-lead" fill="none" d="M{x-14} {y}L{ex} {ey}"/><circle class="f-ink" cx="{ex}" cy="{ey}" r="3.5"/>')
    L1.append(f'<g class="lb"><text class="t-h" x="{x+26}" y="{y+6}">{t}</text><text class="t-s" x="{x+26}" y="{y+28}">{s}</text></g>')
L1.append('</g><g id="c-marks" aria-hidden="true">')
for n, x, y, *_ in calls:
    L1.append(f'<g class="mk"><circle class="f-forest" cx="{x}" cy="{y}" r="16"/><text class="t-n" x="{x}" y="{y+5.5}" text-anchor="middle">{n}</text></g>')
L1.append('</g>')
o += L1

defs = '''<defs>
<linearGradient id="c-gcyl" x1="0" x2="1" y1="0" y2="0"><stop offset="0" style="stop-color:var(--c-s1)"/><stop offset=".35" style="stop-color:var(--c-hi)"/><stop offset="1" style="stop-color:var(--c-s3)"/></linearGradient>
<linearGradient id="c-gdrum" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:var(--c-s1)"/><stop offset=".3" style="stop-color:var(--c-hi)"/><stop offset="1" style="stop-color:var(--c-s3)"/></linearGradient>
</defs>'''
style = '''<style>
.c101-art{--c-ink:light-dark(#2F4A43,#C4D3CC);--c-mut:light-dark(#8A9A94,#5E716B);--c-hi:light-dark(#FFFFFF,#3E534D);--c-s1:light-dark(#E9EDEA,#34463F);--c-s2:light-dark(#C9D3CE,#4A5F58);--c-s3:light-dark(#93A59D,#6F857D);--c-frame:light-dark(#5C7A70,#7E978E);--c-dark:light-dark(#22302C,#0F1715);--c-ground:light-dark(#E8E7DF,#1F2C29);--c-road:light-dark(#D3D2C8,#2A3936);--c-sand:light-dark(#E2D3AE,#6E6550);--c-grav:light-dark(#C2BCA8,#5D5A50);--c-water:light-dark(#BFD8D9,#2F5658);--c-cab:light-dark(#DDE5E1,#3B4F48);--c-glass:light-dark(#4F6E66,#223631);--c-forest:light-dark(#123B32,#BDEB73);--c-on-forest:light-dark(#FFFFFF,#182523);--c-shadow:light-dark(rgba(24,37,35,.12),rgba(0,0,0,.35))}
.c101-art .s-ink{stroke:var(--c-ink);stroke-width:1.3;stroke-linejoin:round}.c101-art .s-frame{stroke:var(--c-frame)}.c101-art .s-mut{stroke:var(--c-mut)}.c101-art .s-pipe{stroke:var(--c-frame);stroke-width:3}
.c101-art .s-lead{stroke:var(--c-ink);stroke-width:1.2}.c101-art .s-forest{stroke:var(--c-forest)}
.c101-art .f-ink{fill:var(--c-ink)}.c101-art .f-s1{fill:var(--c-s1)}.c101-art .f-s2{fill:var(--c-s2)}.c101-art .f-s3{fill:var(--c-s3)}.c101-art .f-frame{fill:var(--c-frame)}.c101-art .f-dark{fill:var(--c-dark)}
.c101-art .f-ground{fill:var(--c-ground)}.c101-art .f-road{fill:var(--c-road)}.c101-art .f-sand{fill:var(--c-sand)}.c101-art .f-grav{fill:var(--c-grav)}.c101-art .f-water{fill:var(--c-water)}.c101-art .f-cab{fill:var(--c-cab)}.c101-art .f-glass{fill:var(--c-glass)}
.c101-art .f-forest{fill:var(--c-forest)}.c101-art .f-shadow{fill:var(--c-shadow)}
.c101-art text{font-family:"Noto Sans",Arial,sans-serif}.c101-art .t-h{font-size:19px;font-weight:700;fill:var(--c-ink)}.c101-art .t-s{font-size:15px;fill:var(--c-ink);opacity:.85}
.c101-art .t-n{font-size:16px;font-weight:800;fill:var(--c-on-forest)}.c101-art .t-tag{font-size:12px;font-weight:700;letter-spacing:.08em;fill:var(--c-ink)}.c101-art .t-sm{font-size:13px;font-weight:700;letter-spacing:.08em;fill:var(--c-forest);stroke:none}
</style>'''
svg = ('<svg class="c101-art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 720" role="img" aria-labelledby="c101T c101D">\n'
       '<title id="c101T">How a central-mix plant makes one load</title>\n'
       '<desc id="c101D">Conceptual side view, not to scale. From left: aggregate bins feed an inclined belt conveyor; two binder silos feed screw conveyors; '
       'at the top of the plant tower, aggregate and binder weigh hoppers on load cells; a water tank and admixture dispensers with a meter; '
       'below the scales, a tilting-drum central mixer discharges through a chute into the rear charge hopper of a conventional rear-discharge truck mixer, '
       'which faces right toward the jobsite. The truck has a long hood, a separate cab, a front steering axle, tandem rear axles, an inclined drum that is higher at the rear, '
       'a drive pedestal, a rear pedestal with a ladder and rollers, and a folded discharge chute.</desc>\n'
       + style + '\n' + defs + '\n' + '\n'.join(o) + '\n</svg>\n')
open(sys.argv[1], 'w').write(svg)
print(len(svg), 'bytes')
