class Either {
    constructor(value, isSuccess) {
        this.value = value;
        this.isSuccess = isSuccess;
    }

    static right(value) {
        return new Either(value, true);
    }

    static left(error) {
        return new Either(error, false);
    }

    static async chain(...fns) {
        const executeChain = async (functions, currentMonad) => {
            if (functions.length === 0) return currentMonad;

            const [currentFn, ...remainingFns] = functions;

            return await currentMonad.flatMapAsync(async (value) => {
                const nextMonad = await currentFn(value);
                return executeChain(remainingFns, nextMonad);
            });
        };
        return executeChain(fns, Either.right(null));
    }

    map(fn) {
        if (!this.isSuccess) return this;
        return Either.right(fn(this.value));
    }

    flatMap(fn) {
        if (!this.isSuccess) return this;
        return fn(this.value);
    }

    async flatMapAsync(fn) {
        if (!this.isSuccess) return this;
        return await fn(this.value);
    }

    static async sequence(eithers) {
        const results = [];
        for (const either of eithers) {
            if (!either.isSuccess) { 
                return either;
            }
            results.push(either.value);
        }
        return Either.right(results);
    }

    fold(onError, onSuccess) {
        if (this.isSuccess) {
            return onSuccess(this.value);
        } else {
            return onError(this.value);
        }
    }
}

export default Either;