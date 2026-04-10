const request = require('supertest');
const app = require('../src/app');

describe('Tests d\'intégration B2 : POST /orders/simulate', () => {

    const validPayload = {
        items: [
            { name: "Pizza Margherita", price: 10.00, quantity: 2 }, // Sous-total : 20.00
            { name: "Tiramisu", price: 5.00, quantity: 1 }            // Sous-total total : 25.00
        ],
        distance: 4, // 2.00 + (1 * 0.50) = 2.50€ de base
        weight: 2,   // Pas de supplément poids
        promoCode: null,
        hour: 15,    // 15h = normal (1.0)
        dayOfWeek: "mardi" 
        // Total attendu : 25.00 + 2.50 = 27.50€
    };

    it('devrait retourner 200 et le prix correct pour une commande normale', async () => {
        const response = await request(app)
            .post('/orders/simulate')
            .send(validPayload);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('total', 27.50);
        expect(response.body).toHaveProperty('deliveryFee', 2.50);
        expect(response.body.subtotal).toBe(25.00);
        expect(response.body.discount).toBe(0);
    });

    it('devrait appliquer une réduction avec un code promo valide', async () => {
        const payloadWithPromo = { ...validPayload, promoCode: "REDUC20" };
        
        const response = await request(app)
            .post('/orders/simulate')
            .send(payloadWithPromo);

        expect(response.status).toBe(200);
        expect(response.body.discount).toBe(5.00); // 20% de 25€
        expect(response.body.total).toBe(22.50);   // 20€ de pizzas + 2.50€ de livraison
    });

    it('devrait appliquer un Surge Pricing le vendredi à 20h', async () => {
        const surgePayload = { ...validPayload, dayOfWeek: "vendredi", hour: 20 };
        
        const response = await request(app)
            .post('/orders/simulate')
            .send(surgePayload);

        expect(response.status).toBe(200);
        expect(response.body.surge).toBe(1.8);
        expect(response.body.deliveryFee).toBe(4.50); // 2.50 * 1.8
        expect(response.body.total).toBe(29.50); // 25.00 + 4.50
    });

    it('devrait retourner 400 si le code promo est expiré', async () => {
        const expiredPayload = { ...validPayload, promoCode: "EXPIRE" };
        
        const response = await request(app)
            .post('/orders/simulate')
            .send(expiredPayload);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error', 'Code promo expiré');
    });

    it('devrait retourner 400 si le panier est vide', async () => {
        const emptyCartPayload = { ...validPayload, items: [] };
        
        const response = await request(app)
            .post('/orders/simulate')
            .send(emptyCartPayload);

        expect(response.status).toBe(400);
        expect(response.body.error).toBe('Le panier est vide');
    });

    it('devrait retourner 400 si la livraison est hors zone (> 10 km)', async () => {
        const farPayload = { ...validPayload, distance: 15 };
        
        const response = await request(app)
            .post('/orders/simulate')
            .send(farPayload);

        expect(response.status).toBe(400);
        expect(response.body.error).toBe('Livraison refusée (hors zone)');
    });

    it('devrait retourner 400 si le restaurant est fermé (ex: 23h)', async () => {
        const latePayload = { ...validPayload, hour: 23 };
        
        const response = await request(app)
            .post('/orders/simulate')
            .send(latePayload);

        expect(response.status).toBe(400);
        expect(response.body.error).toContain('fermé'); 
    });

});

describe('Tests d\'intégration B2 : POST /orders', () => {

    const validOrderPayload = {
        items: [{ name: "Burger", price: 15.00, quantity: 1 }],
        distance: 2, 
        weight: 1,   
        promoCode: null,
        hour: 15,    
        dayOfWeek: "mardi" 
    };

    it('devrait enregistrer la commande, retourner 201 et un ID', async () => {
        const response = await request(app)
            .post('/orders')
            .send(validOrderPayload);

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('id');
        expect(response.body).toHaveProperty('total', 17.00); // 15€ + 2€ livraison
    });

    it('devrait créer deux commandes avec des IDs différents', async () => {
        const res1 = await request(app).post('/orders').send(validOrderPayload);
        const res2 = await request(app).post('/orders').send(validOrderPayload);

        expect(res1.status).toBe(201);
        expect(res2.status).toBe(201);
        expect(res1.body.id).not.toBe(res2.body.id);
    });

    it('devrait retourner 400 si la commande est invalide (panier vide)', async () => {
        const response = await request(app)
            .post('/orders')
            .send({ ...validOrderPayload, items: [] });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error', 'Le panier est vide');
    });

    it('ne devrait PAS enregistrer la commande si elle est invalide (fermé)', async () => {
        const response = await request(app)
            .post('/orders')
            .send({ ...validOrderPayload, hour: 23 });

        expect(response.status).toBe(400);
    });
});

describe('Tests d\'intégration B2 : GET /orders/:id', () => {

    it('devrait retourner 404 pour un ID qui n\'existe pas', async () => {
        const response = await request(app).get('/orders/9999');
        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('error', 'Commande non trouvée');
    });

    it('devrait retrouver une commande fraîchement créée', async () => {
        // Étape A : On crée une commande
        const createRes = await request(app)
            .post('/orders')
            .send({
                items: [{ name: "Salade", price: 10.00, quantity: 1 }],
                distance: 2, weight: 1, promoCode: null, hour: 15, dayOfWeek: "mardi"
            });
        
        expect(createRes.status).toBe(201);
        const newOrderId = createRes.body.id;

        // Étape B : On va la chercher avec GET
        const getRes = await request(app).get(`/orders/${newOrderId}`);
        
        expect(getRes.status).toBe(200);
        expect(getRes.body.id).toBe(newOrderId);
        expect(getRes.body.total).toBe(12.00); // 10€ salade + 2€ livraison base
    });
});

describe('Tests d\'intégration B2 : POST /promo/validate', () => {

    it('devrait retourner 200 et les détails si le code est valide', async () => {
        const response = await request(app)
            .post('/promo/validate')
            .send({ promoCode: "REDUC20", subtotal: 50.00 }); 

        expect(response.status).toBe(200);
        expect(response.body.valid).toBe(true);
        expect(response.body.discount).toBe(10.00); // 20% de 50 = 10
        expect(response.body.newPrice).toBe(40.00);
    });

    it('devrait retourner 400 si le code est expiré', async () => {
        const response = await request(app)
            .post('/promo/validate')
            .send({ promoCode: "EXPIRE", subtotal: 50.00 });

        expect(response.status).toBe(400);
        expect(response.body.error).toBe('Code promo expiré');
    });

    it('devrait retourner 400 si la commande est sous le minimum', async () => {
        const response = await request(app)
            .post('/promo/validate')
            .send({ promoCode: "REDUC20", subtotal: 10.00 }); 

        expect(response.status).toBe(400);
        expect(response.body.error).toContain('Minimum de commande');
    });

    it('devrait retourner 404 si le code est inconnu', async () => {
        const response = await request(app)
            .post('/promo/validate')
            .send({ promoCode: "CODEIMAGINAIRE", subtotal: 50.00 });

        expect(response.status).toBe(404);
        expect(response.body.error).toBe('Code promo inconnu');
    });

    it('devrait retourner 400 si le code promo est absent du body', async () => {
        const response = await request(app)
            .post('/promo/validate')
            .send({ subtotal: 50.00 }); 

        expect(response.status).toBe(400);
        expect(response.body.error).toBe('Code promo manquant');
    });

});