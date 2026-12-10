class RegistryCategory {
    private entries = new Map<string, unknown>();

    add(key: string, value: unknown): this {
        this.entries.set(key, value);
        return this;
    }

    get<T = unknown>(key: string, defaultValue?: T): T | undefined {
        return (this.entries.has(key) ? this.entries.get(key) : defaultValue) as T | undefined;
    }

    contains(key: string): boolean {
        return this.entries.has(key);
    }

    getAll(): unknown[] {
        return Array.from(this.entries.values());
    }
}

class Registry {
    private categories = new Map<string, RegistryCategory>();

    category(name: string): RegistryCategory {
        let cat = this.categories.get(name);
        if (!cat) {
            cat = new RegistryCategory();
            this.categories.set(name, cat);
        }
        return cat;
    }
}

export const registry = new Registry();
