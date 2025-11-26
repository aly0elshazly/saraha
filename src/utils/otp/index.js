/**
 * 
 * @param {*} expiretime -in milliseconds
 * @returns -otp and otpexpires
 */
export function genrateotp(expiretime = 5 * 60 * 1000) {
    const otp = Math.floor(Math.random() * 90000 + 10000);
    const otpexpires = new Date(Date.now() + expiretime);
    return {otp,otpexpires}
    
}
