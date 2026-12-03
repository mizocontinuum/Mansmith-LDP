const categories = new Map();

class Category {
    constructor(name) {
        this.name = name;
        this.entries = new Map();
    }

    add(key, value) {
        this.entries.set(key, value);
        return this;
    }

    get(key, defaultValue = undefined) {
        return this.entries.has(key) ? this.entries.get(key) : defaultValue;
    }

    contains(key) {
        return this.entries.has(key);
    }

    getAll() {
        return Array.from(this.entries.values());
    }
}

export const registry = {
    category(name) {
        if (!categories.has(name)) {
            categories.set(name, new Category(name));
        }
        return categories.get(name);
    },
};
