function calculateDeliveryFee(distance, weight) {
    // 1. Gestion des erreurs (valeurs négatives)
    if (distance < 0 || weight < 0) {
        throw new Error("La distance et le poids ne peuvent pas être négatifs");
    }

    // 2. Vérification de la zone de livraison
    if (distance > 10) {
        throw new Error("Livraison refusée (hors zone)"); 
        // Note : le TP dit "retourne null ou erreur", 
        // jeter une erreur est une meilleure pratique en JS !
    }

    // 3. Frais de base
    let fee = 2.00;

    // 4. Supplément distance (au-delà de 3 km)
    if (distance > 3) {
        // On ne facture que les kilomètres au-dessus de 3
        fee += (distance - 3) * 0.50;
    }

    // 5. Supplément poids (strictement supérieur à 5 kg)
    if (weight > 5) {
        fee += 1.50;
    }

    // On s'assure d'arrondir à 2 décimales pour éviter les bugs liés aux calculs de flottants en JS (ex: 2.0000000000004)
    return Number(fee.toFixed(2));
}


function applyPromoCode(subtotal, promoCode, promoCodes) {
    // Si pas de code ou sous-total négatif
    if (subtotal < 0) throw new Error("Le sous-total ne peut pas être négatif");
    if (!promoCode) return subtotal;

    // Recherche du code dans la liste
    const promo = promoCodes.find(p => p.code === promoCode);

    if (!promo) {
        throw new Error("Code promo inconnu");
    }

    // Vérification de la date d'expiration
    const now = new Date();
    const expiration = new Date(promo.expiresAt);
    if (now > expiration) {
        throw new Error("Code promo expiré");
    }

    // Vérification du minimum de commande
    if (subtotal < promo.minOrder) {
        throw new Error("Minimum de commande non atteint");
    }

    // Calcul de la réduction
    let totalAfterDiscount = subtotal;

    if (promo.type === "percentage") {
        totalAfterDiscount = subtotal - (subtotal * (promo.value / 100));
    } else if (promo.type === "fixed") {
        totalAfterDiscount = subtotal - promo.value;
    }

    // Le prix ne peut pas être négatif
    return Math.max(totalAfterDiscount, 0);
}

function calculateSurge(hour, dayOfWeek) {
    // Normalisation du jour pour éviter les erreurs de majuscules/espaces
    const day = dayOfWeek.toLowerCase().trim();
    
    // Fermé avant 10h et à partir de 22h
    if (hour < 10 || hour >= 22) {
        return 0;
    }

    if (day === 'dimanche') {
        return 1.2;
    }

    if (day === 'vendredi' || day === 'samedi') {
        // Soirée week-end
        if (hour >= 19 && hour < 22) return 1.8;
        return 1.0; 
    }

    if (['lundi', 'mardi', 'mercredi', 'jeudi'].includes(day)) {
        // Déjeuner
        if (hour >= 12 && hour < 13.5) return 1.3;
        // Dîner
        if (hour >= 19 && hour < 21) return 1.5;
        // Normal (10h-11h30, 14h-18h, etc.)
        return 1.0;
    }

    // Sécurité si un jour invalide est renseigné
    throw new Error("Jour de la semaine invalide");
}

function calculateOrderTotal(items, distance, weight, promoCode, hour, dayOfWeek, promoCodes) {
    // Sécurité de base : si le panier est vide ou n'existe pas
    if (!items || items.length === 0) {
        throw new Error("Le panier est vide");
    }

    // 1. Calcul du sous-total
    let subtotal = 0;

    for (const item of items) {
        if (item.price < 0) throw new Error("Un article a un prix négatif");
        subtotal += item.price * item.quantity;
    }

    // Appliquer le code promo
    const totalAfterPromo = applyPromoCode(subtotal, promoCode, promoCodes);
    const discount = subtotal - totalAfterPromo;

    // 3. Calcul de la livraison de base
    const baseDeliveryFee = calculateDeliveryFee(distance, weight);
    
    // 4. Calcul du multiplicateur d'heure (Surge)
    const surge = calculateSurge(hour, dayOfWeek);
    
    // Sécurité : Si surge est à 0, le restaurant est fermé
    if (surge === 0) {
        throw new Error("Le restaurant est fermé à cette heure");
    }

    // On applique le multiplicateur UNIQUEMENT sur les frais de livraison
    const finalDeliveryFee = baseDeliveryFee * surge;

    // 5. Calcul du total de la commande
    const total = totalAfterPromo + finalDeliveryFee;

    return {
        subtotal: Number(subtotal.toFixed(2)),
        discount: Number(discount.toFixed(2)),
        deliveryFee: Number(finalDeliveryFee.toFixed(2)),
        surge: Number(surge.toFixed(1)),
        total: Number(total.toFixed(2))
    };
}


module.exports = { calculateDeliveryFee, applyPromoCode, calculateSurge, calculateOrderTotal };