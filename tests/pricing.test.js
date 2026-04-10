const { calculateDeliveryFee, applyPromoCode, calculateSurge, calculateOrderTotal } = require('../src/pricing');

describe('Fonction 1 : calculateDeliveryFee', () => {

    it('devrait retourner le prix de base pour une courte distance et un poids léger', () => {
        // 2 km, 1 kg -> 2.00€
        expect(calculateDeliveryFee(2, 1)).toBe(2.00);
    });

    it('devrait calculer le prix pour une distance moyenne (7 km, 3 kg)', () => {
        // 7 km -> base 2.00 + (4 * 0.50) = 4.00€
        expect(calculateDeliveryFee(7, 3)).toBe(4.00);
    });

    it('devrait ajouter le supplément poids (5 km, 8 kg)', () => {
        // 5 km -> base 2.00 + (2 * 0.50) = 3.00€
        // 8 kg -> supplément 1.50€ -> 4.50€
        expect(calculateDeliveryFee(5, 8)).toBe(4.50);
    });

    it('ne devrait pas facturer de supplément pour exactement 3 km', () => {
        // Exactement 3 km -> base uniquement
        expect(calculateDeliveryFee(3, 2)).toBe(2.00);
    });

    it('devrait accepter la commande à la limite exacte de 10 km', () => {
        // 10 km -> base 2.00 + (7 * 0.50) = 5.50€
        expect(calculateDeliveryFee(10, 2)).toBe(5.50);
    });

    it('ne devrait pas facturer de supplément poids pour exactement 5 kg', () => {
        // Exactement 5 kg -> pas de supplément
        // 4 km -> base 2.00 + (1 * 0.50) = 2.50€
        expect(calculateDeliveryFee(4, 5)).toBe(2.50);
    });

    it('devrait jeter une erreur pour une distance > 10 km (15 km)', () => {
        expect(() => calculateDeliveryFee(15, 2)).toThrow("Livraison refusée");
    });

    it('devrait jeter une erreur pour une distance négative', () => {
        expect(() => calculateDeliveryFee(-5, 2)).toThrow("ne peuvent pas être négatifs");
    });

    it('devrait jeter une erreur pour un poids négatif', () => {
        expect(() => calculateDeliveryFee(5, -2)).toThrow("ne peuvent pas être négatifs");
    });

    it('devrait accepter une distance de 0 km', () => {
        // Distance 0 = valide (par exemple livraison dans le même bâtiment)
        expect(calculateDeliveryFee(0, 1)).toBe(2.00);
    });

    it('devrait valider le calcul précis : 6 km, 2 kg = 3.50', () => {
        expect(calculateDeliveryFee(6, 2)).toBe(3.50);
    });

    it('devrait valider le calcul précis max : 10 km, 6 kg = 7.00', () => {
        expect(calculateDeliveryFee(10, 6)).toBe(7.00);
    });
});


describe('Fonction 2 : applyPromoCode', () => {
    // Fausse base de données pour nos tests
    const mockDb = [
        { code: "POURCENT20", type: "percentage", value: 20, minOrder: 15.00, expiresAt: "2099-12-31" },
        { code: "FIXE5", type: "fixed", value: 5, minOrder: 10.00, expiresAt: "2099-12-31" },
        { code: "EXPIRE", type: "fixed", value: 5, minOrder: 10.00, expiresAt: "2020-01-01" },
        { code: "TROPFORT", type: "fixed", value: 50, minOrder: 10.00, expiresAt: "2099-12-31" },
        { code: "SANS_MIN", type: "percentage", value: 10, minOrder: 0, expiresAt: "2099-12-31" }
    ];

    it('devrait appliquer une réduction en pourcentage (20% de 50€ = 40€)', () => {
        expect(applyPromoCode(50, "POURCENT20", mockDb)).toBe(40);
    });

    it('devrait appliquer une réduction fixe (30€ - 5€ = 25€)', () => {
        expect(applyPromoCode(30, "FIXE5", mockDb)).toBe(25);
    });

    it('devrait accepter le code si le minOrder est atteint pile poil', () => {
        expect(applyPromoCode(15, "POURCENT20", mockDb)).toBe(12);
    });

    it('devrait jeter une erreur si le code est expiré', () => {
        expect(() => applyPromoCode(30, "EXPIRE", mockDb)).toThrow("Code promo expiré");
    });

    it('devrait jeter une erreur si la commande est sous le minOrder', () => {
        expect(() => applyPromoCode(10, "POURCENT20", mockDb)).toThrow("Minimum de commande non atteint");
    });

    it('devrait jeter une erreur si le code est inconnu', () => {
        expect(() => applyPromoCode(30, "NOUVEAUCODE", mockDb)).toThrow("Code promo inconnu");
    });

    it('ne devrait jamais renvoyer un total négatif avec un code fixe', () => {
        // 15€ - 50€ = -35€ -> doit ramener à 0
        expect(applyPromoCode(15, "TROPFORT", mockDb)).toBe(0);
    });

    it('devrait renvoyer 0 si le sous-total de base est 0', () => {
    expect(applyPromoCode(0, "SANS_MIN", mockDb)).toBe(0); 
    });

    it('devrait retourner le prix de base si promoCode est null', () => {
        expect(applyPromoCode(50, null, mockDb)).toBe(50);
    });

    it('devrait retourner le prix de base si promoCode est vide', () => {
        expect(applyPromoCode(50, "", mockDb)).toBe(50);
    });

    it('devrait jeter une erreur si le sous-total est négatif', () => {
        expect(() => applyPromoCode(-10, "FIXE5", mockDb)).toThrow("Le sous-total ne peut pas être négatif");
    });
});


describe('Fonction 3 : calculateSurge', () => {

    it('devrait retourner 1.0 (normal) un mardi à 15h', () => {
        expect(calculateSurge(15, 'mardi')).toBe(1.0);
    });

    it('devrait retourner 1.3 (déjeuner) un mercredi à 12h30', () => {
        expect(calculateSurge(12.5, 'mercredi')).toBe(1.3);
    });

    it('devrait retourner 1.5 (dîner) un jeudi à 20h', () => {
        expect(calculateSurge(20, 'jeudi')).toBe(1.5);
    });

    it('devrait retourner 1.8 (soirée week-end) un vendredi à 21h', () => {
        expect(calculateSurge(21, 'vendredi')).toBe(1.8);
    });

    it('devrait retourner 1.2 (dimanche) un dimanche à 14h', () => {
        expect(calculateSurge(14, 'dimanche')).toBe(1.2);
    });

    it('devrait retourner 1.0 à 11h30 pile (fin du matin normal, avant déjeuner)', () => {
        // À 11.5 (11h30), on n'est pas encore >= 12, donc normal
        expect(calculateSurge(11.5, 'lundi')).toBe(1.0);
    });

    it('devrait retourner 1.5 à 19h00 pile en semaine (début du dîner)', () => {
        expect(calculateSurge(19, 'mardi')).toBe(1.5);
    });

    it('devrait retourner 0 (fermé) à 9h59', () => {
        expect(calculateSurge(9.99, 'jeudi')).toBe(0);
    });

    it('devrait retourner 0 (fermé) à 22h00 pile', () => {
        expect(calculateSurge(22, 'samedi')).toBe(0);
    });

    it('devrait accepter les jours avec des majuscules', () => {
        expect(calculateSurge(14, 'Dimanche')).toBe(1.2);
    });
});

describe('Fonction 4 : calculateOrderTotal', () => {

    // On prépare des données réutilisables pour nos tests
    const mockDb = [
        { code: "REDUC20", type: "percentage", value: 20, minOrder: 15.00, expiresAt: "2099-12-31" }
    ];
    
    const normalItems = [
        { name: "Pizza", price: 12.50, quantity: 2 } // Sous-total = 25.00€
    ];

    it('devrait calculer une commande normale sans promo (Mardi 15h, 5km)', () => {
        // Livraison 5km, 2kg = 2.00 + (2 * 0.50) = 3.00€
        // Surge Mardi 15h = 1.0 -> Frais finaux = 3.00€
        // Total = 25.00 + 3.00 = 28.00€
        const result = calculateOrderTotal(normalItems, 5, 2, null, 15, 'mardi', mockDb);
        expect(result.total).toBe(28.00);
    });

    it('devrait calculer une commande avec code promo et surge pricing (Vendredi 20h)', () => {
        // Promo 20% sur 25.00€ = -5.00€ (Nouveau sous-total = 20.00€)
        // Livraison 5km, 2kg = 3.00€
        // Surge Vendredi 20h = 1.8 -> Frais finaux = 3.00 * 1.8 = 5.40€
        // Total = 20.00 + 5.40 = 25.40€
        const result = calculateOrderTotal(normalItems, 5, 2, "REDUC20", 20, 'vendredi', mockDb);
        expect(result.total).toBe(25.40);
        expect(result.discount).toBe(5.00);
        expect(result.deliveryFee).toBe(5.40);
    });

    it('devrait jeter une erreur si le panier est vide', () => {
        expect(() => calculateOrderTotal([], 5, 2, null, 15, 'mardi', mockDb)).toThrow("Le panier est vide");
    });

    it('devrait jeter une erreur si le panier est null', () => {
        expect(() => calculateOrderTotal(null, 5, 2, null, 15, 'mardi', mockDb)).toThrow("Le panier est vide");
    });

    it('devrait jeter une erreur si un article a un prix négatif', () => {
        const badItems = [{ name: "Bug", price: -10, quantity: 1 }];
        expect(() => calculateOrderTotal(badItems, 5, 2, null, 15, 'mardi', mockDb)).toThrow("Un article a un prix négatif");
    });

    it('devrait jeter une erreur si le restaurant est fermé (ex: 23h)', () => {
        expect(() => calculateOrderTotal(normalItems, 5, 2, null, 23, 'mardi', mockDb)).toThrow("Le restaurant est fermé");
    });

    it('devrait jeter une erreur si la distance est hors zone (> 10km)', () => {
        // L'erreur va remonter directement depuis ta Fonction 1 !
        expect(() => calculateOrderTotal(normalItems, 15, 2, null, 15, 'mardi', mockDb)).toThrow("Livraison refusée");
    });

    it('devrait vérifier que subtotal + deliveryFee = total (sans promo)', () => {
        const result = calculateOrderTotal(normalItems, 5, 2, null, 15, 'mardi', mockDb);
        expect(result.subtotal + result.deliveryFee).toBe(result.total);
        expect(result.discount).toBe(0); // Sans promo, le discount doit être 0
    });

    it('devrait vérifier que le surge ne s\'applique qu\'à la livraison', () => {
        // En heure de pointe, le sous-total des pizzas ne doit pas augmenter, seule la livraison augmente
        const result = calculateOrderTotal(normalItems, 5, 2, null, 20, 'vendredi', mockDb);
        expect(result.subtotal).toBe(25.00); // Reste 25.00
        expect(result.surge).toBe(1.8);
    });

    it('devrait retourner un objet avec la structure exacte demandée', () => {
        const result = calculateOrderTotal(normalItems, 5, 2, "REDUC20", 15, 'mardi', mockDb);
        
        // On vérifie que toutes les clés existent
        expect(result).toHaveProperty('subtotal');
        expect(result).toHaveProperty('discount');
        expect(result).toHaveProperty('deliveryFee');
        expect(result).toHaveProperty('surge');
        expect(result).toHaveProperty('total');
    });

});