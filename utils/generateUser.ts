import { randomUUID } from 'node:crypto';

// Everything the signup form (and POST /api/createAccount) asks for.
export type ShopUser = {
    name: string;
    email: string;
    password: string;
    title: 'Mr' | 'Mrs';
    birthDay: string;
    birthMonth: string;
    birthYear: string;
    firstName: string;
    lastName: string;
    company: string;
    address1: string;
    address2: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    mobileNumber: string;
};

// A new user for each call. Only the email has to be unique, so it gets a random id.
export function generateUser(): ShopUser {
    const id = randomUUID().slice(0, 8);
    return {
        name: `QA Shopper ${id}`,
        email: `qa.shopper.${id}@example.com`,
        password: 'Test-Pass-123',
        title: 'Mr',
        birthDay: '10',
        birthMonth: '5',
        birthYear: '1990',
        firstName: 'QA',
        lastName: 'Shopper',
        company: 'Test Company',
        address1: '1 Test Street',
        address2: '',
        country: 'Canada',
        state: 'Ontario',
        city: 'Toronto',
        zipcode: 'M5V 2T6',
        mobileNumber: '5551234567',
    };
}
