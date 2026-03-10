import Either from './either.js'
const repeatAsync = async (n, fn) => {
    if (n <= 0) return Either.right();
    
    const result = await fn();
    return await result.flatMapAsync(() => repeatAsync(n - 1, fn));
};

export default repeatAsync;