const generateCoI = () => {
    const fin = "A9999";
    const prefix = "CH";
    const year = new Date().getFullYear().toString().slice(-2);

    const getRandomChar = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        return chars.charAt(Math.floor(Math.random() * chars.length));
    };

    const sequenceNumber = Array.from({ length: 6 }, getRandomChar).join('');

    return `${prefix}${fin}${year}${sequenceNumber}`;
};




module.exports = generateCoI;
