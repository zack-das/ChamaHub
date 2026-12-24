

const {
    scrypt,
    randomBytes,
    timingSafeEqual
} = require('node:crypto');

const { promisify } = require('node:util');

const scryptAsync = promisify(scrypt);

// HASH PASSWORD
async function hashPassword(password) {

    const salt = randomBytes(16).toString('hex');

    const N = 32768;
    const r = 8;
    const p = 1;

    const derivedKey = await scryptAsync(
        password,
        salt,
        64,
        {
            N,
            r,
            p,
            maxmem: 64 * 1024 * 1024
        }
    );

    return [
        'scrypt',
        N,
        r,
        p,
        salt,
        derivedKey.toString('hex')
    ].join('$');
}


// VERIFY PASSWORD
async function verifyPassword(storedHash, password) {

    try {

        const [
            algorithm,
            N,
            r,
            p,
            salt,
            originalHash
        ] = storedHash.split('$');

        if (algorithm !== 'scrypt') {
            return false;
        }

        const expected = Buffer.from(
            originalHash,
            'hex'
        );

        const actual = await scryptAsync(
            password,
            salt,
            expected.length,
            {
                N: Number(N),
                r: Number(r),
                p: Number(p),
                maxmem: 64 * 1024 * 1024
            }
        );

        return timingSafeEqual(
            expected,
            actual
        );

    } catch {
        return false;
    }
}


module.exports = {
    hashPassword,
    verifyPassword
};
