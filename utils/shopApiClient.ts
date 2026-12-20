import { expect, type APIRequestContext } from '@playwright/test';
import type { ShopUser } from './generateUser';

// Shapes of the JSON the API sends back.
export type Product = {
    id: number;
    name: string;
    price: string;
    brand: string;
    category: {
        usertype: { usertype: string };
        category: string;
    };
};

// The API always answers with HTTP 200; the real status is `responseCode` in the body.
// On success the body has `products`; on an error it has `message` instead.
export type ProductsResponse = {
    responseCode: number;
    products?: Product[];
    message?: string;
};

// Account endpoints answer with only a code and a message, e.g. { responseCode: 201, message: "User created!" }.
export type AccountResponse = {
    responseCode: number;
    message: string;
};

export class ShopApiClient {
    // `request` sends HTTP calls without a browser. It uses baseURL from the config,
    // so paths start at /api.
    constructor(private readonly request: APIRequestContext) {}

    async getProducts(): Promise<ProductsResponse> {
        const response = await this.request.get('/api/productsList');
        return response.json();
    }

    // Leave out the keyword to send the request without the search_product field.
    async searchProducts(keyword?: string): Promise<ProductsResponse> {
        const response = await this.request.post('/api/searchProduct', {
            // `form` sends the body form-encoded (search_product=top), which this API expects.
            form: keyword === undefined ? {} : { search_product: keyword },
        });
        return response.json();
    }

    // The field names are the ones the API expects (snake_case), filled from the ShopUser.
    async createAccount(user: ShopUser): Promise<void> {
        const response = await this.request.post('/api/createAccount', {
            form: {
                name: user.name,
                email: user.email,
                password: user.password,
                title: user.title,
                birth_date: user.birthDay,
                birth_month: user.birthMonth,
                birth_year: user.birthYear,
                firstname: user.firstName,
                lastname: user.lastName,
                company: user.company,
                address1: user.address1,
                address2: user.address2,
                country: user.country,
                zipcode: user.zipcode,
                state: user.state,
                city: user.city,
                mobile_number: user.mobileNumber,
            },
        });
        const body: AccountResponse = await response.json();
        expect(body.responseCode, body.message).toBe(201);
    }

    async deleteAccount(email: string, password: string): Promise<void> {
        const response = await this.request.delete('/api/deleteAccount', { form: { email, password } });
        const body: AccountResponse = await response.json();
        expect(body.responseCode, body.message).toBe(200);
    }

    // true = an account with this email and password exists ("User exists!"), false = it doesn't.
    async verifyLogin(email: string, password: string): Promise<boolean> {
        const response = await this.request.post('/api/verifyLogin', { form: { email, password } });
        const body: AccountResponse = await response.json();
        return body.responseCode === 200;
    }
}
