import type { APIRequestContext } from '@playwright/test';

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
}
