// const pdf = require('pdf-parse');
const mammoth = require('mammoth');

const parseFile = async (file) => {
    const { buffer, mimetype, originalname } = file;

    if (mimetype === 'application/pdf') {
        const data = await pdf(buffer);
        return data.text;
    } else if (mimetype === 'text/plain') {
        return buffer.toString('utf8');
    } else if (
        mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        mimetype === 'application/msword'
    ) {
        const data = await mammoth.extractRawText({ buffer });
        return data.value;
    }

    throw new Error(`Unsupported file type: ${mimetype}`);
};

module.exports = { parseFile };
