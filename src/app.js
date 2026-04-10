const express = require('express');
const { isValidEmail } = require('./validators');
const { calculateOrderTotal, applyPromoCode } = require('./pricing');

const app = express();
app.use(express.json());

// Fausse base de données pour les promos (à mettre en haut)
const promoCodesDB = [
    { code: "REDUC20", type: "percentage", value: 20, minOrder: 15.00, expiresAt: "2099-12-31" },
    { code: "EXPIRE", type: "fixed", value: 5, minOrder: 10.00, expiresAt: "2020-01-01" }
];

const ordersDB = [];


// Route 4 : Simuler une commande
app.post('/orders/simulate', (req, res) => {
    try {
        const { items, distance, weight, promoCode, hour, dayOfWeek } = req.body;

        // On appelle la fonction 4 qu'on a codée précédemment
        const result = calculateOrderTotal(
            items, 
            distance, 
            weight, 
            promoCode, 
            hour, 
            dayOfWeek, 
            promoCodesDB // On passe notre base de données
        );

        // Si tout s'est bien passé, on renvoie 200 (OK) avec le détail du prix
        res.status(200).json(result);

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Route 5 : Créer et enregistrer une commande
app.post('/orders', (req, res) => {
    try {
        const { items, distance, weight, promoCode, hour, dayOfWeek } = req.body;

        const pricingDetails = calculateOrderTotal(
            items, 
            distance,
            weight,
            promoCode,
            hour,
            dayOfWeek,
            promoCodesDB
        );
        const newOrderId = ordersDB.length + 1;
        
        const newOrder = {
            id: newOrderId,
            ...pricingDetails
        };
        
        ordersDB.push(newOrder);
        
        res.status(201).json(newOrder);

    } catch (error) {
        // En cas d'erreur de calcul (panier vide, fermé, etc.), on renvoie 400
        res.status(400).json({ error: error.message });
    }
});

// Route 6 : Récupérer une commande par son ID
app.get('/orders/:id', (req, res) => {
    // req.params.id est toujours une string (ex: "1"). On le convertit en nombre.
    const orderId = Number(req.params.id); 

    // On cherche dans notre tableau ordersDB
    const order = ordersDB.find(o => o.id === orderId);

    if (!order) {
        // 404 = Not Found
        return res.status(404).json({ error: "Commande non trouvée" });
    }

    // 200 = OK
    res.status(200).json(order);
});

// Route 7 : Valider un code promo
app.post('/promo/validate', (req, res) => {
    try {
        const { promoCode, subtotal } = req.body;

        if (!promoCode) {
            return res.status(400).json({ error: "Code promo manquant" });
        }

        const newTotal = applyPromoCode(subtotal, promoCode, promoCodesDB);
        const discount = subtotal - newTotal;

        res.status(200).json({
            valid: true,
            originalPrice: subtotal,
            newPrice: newTotal,
            discount: discount
        });

    } catch (error) {
        // Règle du TP : Code inconnu -> 404
        if (error.message === "Code promo inconnu") {
            return res.status(404).json({ error: error.message });
        }
        
        // Pour les autres erreurs (expiré, minimum non atteint) -> 400
        res.status(400).json({ error: error.message });
    }
});

module.exports = app;