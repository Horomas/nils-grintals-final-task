// Everything the payment form asks for.
export type CardDetails = {
    nameOnCard: string;
    cardNumber: string;
    cvc: string;
    expiryMonth: string;
    expiryYear: string;
};

// Fixed test values, only the name changes. The site's payment is fake, and
// 4111 1111 1111 1111 is the standard test card number.
export function generateCardDetails(nameOnCard: string): CardDetails {
    return {
        nameOnCard,
        cardNumber: '4111111111111111',
        cvc: '123',
        expiryMonth: '12',
        expiryYear: '2030',
    };
}
