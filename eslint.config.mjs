import tseslint from 'typescript-eslint';
export default tseslint.config({ignores:['.next/**','preview/**','node_modules/**']},...tseslint.configs.recommended,{rules:{'@typescript-eslint/no-unused-vars':['error',{argsIgnorePattern:'^_'}]}});
