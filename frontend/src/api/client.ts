const API_BASE_URL = '/api';

interface RequestOptions extends RequestInit {
  body?: any;
}

class APIClient {
  private async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config: RequestInit = {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    if (options.body) {
      config.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Unknown error occurred');
    }
  }

  async register(email: string, password: string, firstName: string, lastName: string) {
    return this.request('/auth/register', {
      method: 'POST',
      body: { email, password, firstName, lastName },
    });
  }

  async login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
  }

  async logout() {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  async refreshToken() {
    return this.request('/auth/refresh', {
      method: 'POST',
    });
  }

  async getSession() {
    return this.request('/auth/session');
  }

  async getProfile() {
    return this.request('/profile');
  }

  async updateProfile(firstName: string, lastName: string) {
    return this.request('/profile', {
      method: 'PUT',
      body: { firstName, lastName },
    });
  }

  async changePassword(currentPassword: string, newPassword: string) {
    return this.request('/profile/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword },
    });
  }

  async getAddresses() {
    return this.request('/addresses');
  }

  async getAddress(id: string) {
    return this.request(`/addresses/${id}`);
  }

  async createAddress(address: any) {
    return this.request('/addresses', {
      method: 'POST',
      body: address,
    });
  }

  async updateAddress(id: string, address: any) {
    return this.request(`/addresses/${id}`, {
      method: 'PUT',
      body: address,
    });
  }

  async deleteAddress(id: string) {
    return this.request(`/addresses/${id}`, {
      method: 'DELETE',
    });
  }

  async getWishlist() {
    return this.request('/wishlist');
  }

  async addToWishlist(item: any) {
    return this.request('/wishlist', {
      method: 'POST',
      body: item,
    });
  }

  async removeFromWishlist(id: string) {
    return this.request(`/wishlist/${id}`, {
      method: 'DELETE',
    });
  }

  async getOrders() {
    return this.request('/orders');
  }

  async getOrder(id: string) {
    return this.request(`/orders/${id}`);
  }
}

export const apiClient = new APIClient();
