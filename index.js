const axios = require('axios');

async function getBinanceP2PRate() {
    // Endpoint oficial usado por la web de Binance (API no documentada)
    const url = 'https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search';

    // Configuración de la petición
    const headers = {
        'Content-Type': 'application/json',
        // El User-Agent es vital para que Binance no rechace la petición creyendo que es un bot malicioso
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    };

    // Payload: Aquí defines qué estás buscando
    const dataPayload = {
        fiat: 'VES',
        page: 1,
        rows: 10,             // Cantidad de anuncios a analizar
        tradeType: 'BUY',     // 'BUY' significa que TÚ compras (ves anuncios de venta de los comerciantes)
        asset: 'USDT',
        countries: [],
        proMerchantAds: false, // false = todos, true = solo verificados
        shieldMerchantAds: false,
        payTypes: ['PagoMovil'] // Filtro de banco. Ej: ['Banesco', 'Mercantil'] o [] para todos.
    };

    try {
        console.log('Consultando Binance P2P...');
        const response = await axios.post(url, dataPayload, { headers });

        if (response.data && response.data.data) {
            const ads = response.data.data;

            if (ads.length === 0) {
                console.log('No se encontraron anuncios con esos filtros.');
                return;
            }

            let totalPrice = 0;
            let count = 0;

            console.log('\n--- Top 10 Órdenes (Pago Móvil) ---');

            ads.forEach((ad) => {
                const advertiser = ad.advertiser.nickName;
                const price = parseFloat(ad.adv.price);
                const limitMin = ad.adv.minSingleTransAmount;
                const limitMax = ad.adv.dynamicMaxSingleTransAmount;

                console.log(`${advertiser.padEnd(20)} | ${price.toFixed(2)} VES | Límites: ${limitMin} - ${limitMax}`);

                totalPrice += price;
                count++;
            });

            const average = totalPrice / count;
            console.log('-'.repeat(50));
            console.log(`\n>>> TASA PROMEDIO: ${average.toFixed(2)} VES/USDT`);

            return average;
        }

    } catch (error) {
        console.error('Error consultando Binance:', error.message);
    }
}

// Ejecutar la función
getBinanceP2PRate();