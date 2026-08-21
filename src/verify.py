import json, sys, io
import os as _os
_D = _os.path.dirname(_os.path.abspath(__file__))
_p = lambda f: _os.path.join(_D, f)

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
d = json.load(open(_p('tables.json')))

def chk(name, rows):
    """rows: T, rho, cp, k, alpha, mu, nu, Pr  -> check nu=mu/rho, alpha=k/(rho cp), Pr=nu/alpha"""
    worst = {'nu':0,'alpha':0,'Pr':0}
    bad = []
    for T,rho,cp,k,al,mu,nu,Pr in rows:
        e1 = abs(mu/rho - nu)/nu
        e2 = abs(k/(rho*cp) - al)/al
        e3 = abs(nu/al - Pr)/Pr
        for key,e in (('nu',e1),('alpha',e2),('Pr',e3)):
            worst[key] = max(worst[key], e)
        if max(e1,e2,e3) > 0.01:
            bad.append((T, round(e1*100,2), round(e2*100,2), round(e3*100,2)))
    print(f"{name}: max rel err  nu={worst['nu']*100:.2f}%  alpha={worst['alpha']*100:.2f}%  Pr={worst['Pr']*100:.2f}%   rows>1%: {bad if bad else 'none'}")

chk('AIR  ', d['air'])
chk('STEAM', d['steam'])

# water: Pr_liquid = mu*cp/k ; Pr_vapor = mu_v*cp_v/k_v
worst_l = worst_v = 0; bad=[]
for r in d['water']:
    T,P,rl,rv,hfg,cpl,cpv,kl,kv,mul,muv,Prl,Prv,beta = r
    if None in (cpl,kl,mul,Prl): continue
    e1 = abs(mul*cpl/kl - Prl)/Prl
    e2 = abs(muv*cpv/kv - Prv)/Prv
    worst_l=max(worst_l,e1); worst_v=max(worst_v,e2)
    if max(e1,e2) > 0.02: bad.append((T, round(e1*100,1), round(e2*100,1)))
print(f"WATER: max rel err  Pr_liq={worst_l*100:.2f}%  Pr_vap={worst_v*100:.2f}%   rows>2%: {bad if bad else 'none'}")

# monotonic T + sane ranges
for n,rows in (('air',d['air']),('steam',d['steam']),('water',d['water'])):
    Ts=[r[0] for r in rows]
    print(f"{n}: T monotonic={all(b>a for a,b in zip(Ts,Ts[1:]))}  range={Ts[0]}..{Ts[-1]}  n={len(Ts)}")
