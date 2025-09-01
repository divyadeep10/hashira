const fs = require('fs');

function conv(val, b) {
    let r = 0n;
    const bn = BigInt(b);
    for (let i = 0; i < val.length; i++) {
        const d = val[i];
        let dv;
        if (d >= '0' && d <= '9') dv = BigInt(d.charCodeAt(0) - 48);
        else if (d >= 'a' && d <= 'z') dv = BigInt(d.charCodeAt(0) - 87);
        else if (d >= 'A' && d <= 'Z') dv = BigInt(d.charCodeAt(0) - 55);
        else throw new Error(`bad digit '${d}' for base ${b}`);
        if (dv >= bn) throw new Error(`digit '${d}' not valid for base ${b}`);
        r = r * bn + dv;
    }
    return r;
}

function lagr(points) {
    const k = points.length;
    let num = 0n, den = 1n;
    for (let i = 0; i < k; i++) {
        const [xi, yi] = points[i];
        let n = 1n, d = 1n;
        for (let j = 0; j < k; j++) {
            if (i !== j) {
                const [xj] = points[j];
                n *= -xj;
                d *= (xi - xj);
            }
        }
        num = num * d + yi * n * den;
        den = den * d;
    }
    if (num % den !== 0n) throw new Error("bad calc");
    return num / den;
}

function parse(data) {
    const pts = [];
    const { n, k } = data.keys;
    console.log(`roots: ${n}, need: ${k}`);
    for (let key in data) {
        if (key !== 'keys' && !isNaN(parseInt(key))) {
            const x = BigInt(parseInt(key));
            const base = parseInt(data[key].base);
            const val = data[key].value;
            try {
                const y = conv(val, base);
                pts.push([x, y]);
                console.log(`(${x}, ${y})`);
            } catch (e) {
                console.error(`err ${key}:`, e.message);
            }
        }
    }
    const sel = pts.slice(0, data.keys.k);
    console.log(`using ${sel.length}`);
    return sel;
}

function solve(f) {
    try {
        console.log(`\n=== ${f} ===`);
        const d = JSON.parse(fs.readFileSync(f, 'utf8'));
        const pts = parse(d);
        pts.forEach(([x, y], i) => console.log(`p${i + 1}: (${x}, ${y})`));
        const s = lagr(pts);
        console.log(`secret: ${s}`);
        if (s < 0n) console.log(`neg secret, abs: ${-s}`);
        return s;
    } catch (e) {
        console.error('fail:', e.message);
        return null;
    }
}

if (require.main === module) {
    console.log('Shamir Solver');
    console.log('=============');
    const s1 = solve('testcase1.json');
    const s2 = solve('testcase2.json');
    console.log('\n=== RES ===');
    console.log(`t1: ${s1}`);
    console.log(`t2: ${s2}`);
}

module.exports = { conv, lagr, parse, solve };
