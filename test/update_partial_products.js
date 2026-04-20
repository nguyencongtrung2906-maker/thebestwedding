const mongoose = require('mongoose');
const Product = require('./models/product');

async function updateProducts() {
    try {
        await mongoose.connect('mongodb://localhost:27017/test');
        console.log('Connected to DB');

        const updates = [
            {
                id: '69cf6bb92bbb54ca4b86797b',
                images: ['vest-cuoi-han-quoc-1.png', 'vest-cuoi-han-quoc-2.png', 'vest-cuoi-han-quoc-3.png']
            },
            {
                id: '69cf6bb92bbb54ca4b86797c',
                images: ['vest-cuoi-classic-1.png', 'vest-cuoi-classic-2.png', 'vest-cuoi-classic-3.png']
            }
        ];

        for (const update of updates) {
            await Product.findByIdAndUpdate(update.id, { images: update.images });
            console.log(`Updated product ${update.id}`);
        }

        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

updateProducts();
