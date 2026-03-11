# Implementation Plan: Phase 4 & 5

This document outlines the implementation plan for Phase 4 (WASM & Browser Support) and Phase 5 (Production Polish) of the `rose-squared-sdk` project. It also includes a plan for creating a JavaScript example to demonstrate the search functionality.

## Phase 4: WASM & Browser Support

The goal of this phase is to make the SDK available as a WASM module that can run in the browser, using IndexedDB for persistent storage.

### 1. Create WASM Bindings

- **Create `src/wasm/mod.rs` and `src/wasm/bindings.rs`:** These files will contain the WASM-specific code. `src/wasm/mod.rs` will export the modules, and `src/wasm/bindings.rs` will contain the `wasm-bindgen` definitions.
- **Update `src/lib.rs`:** Add `pub mod wasm;` to `src/lib.rs` to include the new module.

### 2. Implement `IndexedDbStore`

- **Create `src/wasm/indexed_db_store.rs`:** This file will contain the `IndexedDbStore` struct.
- **Implement `EncryptedStore` Trait:** `IndexedDbStore` will implement the `EncryptedStore` trait. It will use `web-sys` to interact with IndexedDB. The implementation will be asynchronous, using `js-sys` and `wasm-bindgen-futures`.
- **Store Structure:** The IndexedDB database will have a single object store for the encrypted EDB entries. The key will be the tag, and the value will be the encrypted entry.

### 3. Create `WasmVault` Wrapper

- **Create `WasmVault` in `src/wasm/bindings.rs`:** This struct will be the main entry point for the WASM module. It will be annotated with `#[wasm_bindgen]`.
- **Composition:** `WasmVault` will hold an instance of `PrivacyVault` and `IndexedDbStore`.
- **Expose Methods:** The following methods will be exposed to JavaScript, annotated with `#[wasm_bindgen]`:
    - `#[wasm_bindgen(constructor)] pub fn new(password: &str, salt: &[u8]) -> Self`: Creates a new vault.
    - `#[wasm_bindgen(static_method_of = WasmVault, js_name = fromExported)] pub async fn from_exported(password: &str, salt: &[u8], blob: &[u8]) -> Self`: Creates a vault from an exported state.
    - `#[wasm_bindgen] pub async fn add_document(&mut self, keywords: JsValue, doc_id: &str) -> Result<(), JsValue>`: Adds a document. `keywords` will be a `JsValue` that will be deserialized from a JS array of strings.
    - `#[wasm_bindgen] pub async fn delete_document(&mut self, keyword: &str, doc_id: &str) -> Result<(), JsValue>`: Deletes a document.
    - `#[wasm_bindgen] pub async fn search(&self, keyword: &str) -> Result<JsValue, JsValue>`: Searches for a keyword. The result will be a `JsValue` serialized into a JS array of strings.
    - `#[wasm_bindgen] pub fn export_state(&self) -> Result<Vec<u8>, JsValue>`: Exports the client state.

### 4. Build and Test

- **Update `Cargo.toml`:** Ensure the `wasm` feature correctly includes all necessary dependencies.
- **Build with `wasm-pack`:** Use the command `wasm-pack build --target web --features wasm`.
- **Create a Test Page:** Create an `examples/web` directory with `index.html`, `main.js`, and `package.json` to test the WASM module in a browser.

## Phase 5: Production Polish

This phase focuses on making the SDK production-ready by adding benchmarks, improving state persistence, and refining error handling.

### 1. Benchmarking

- **Add `criterion`:** Add `criterion` to the `dev-dependencies` in `Cargo.toml`.
- **Create Benchmarks:** Create a `benches` directory and add benchmark files for the core operations (`add_document`, `search`, `delete_document`).
- **Analyze Performance:** Use the benchmarks to identify and address any performance bottlenecks.

### 2. Encrypted State Persistence

- **Add Robust Tests:** Add more tests for `ClientStateTable`'s `export_encrypted` and `import_encrypted` methods.
- **Test Edge Cases:** Test with empty state, large state, and corrupted data to ensure robustness.
- **Verify Serialization:** Double-check the binary serialization format for production use.

### 3. Logging and Error Handling

- **Add Logging:** Integrate the `log` and `wasm-logger` crates to provide better diagnostics in both native and WASM environments.
- **Refine `VaultError`:** Convert `VaultError` to a `JsValue` to provide more detailed error information to the JavaScript frontend.

## JavaScript Example with SQLite

To demonstrate the search functionality in a way that is easy to understand, we will create two examples:

### 1. WASM/JS Example with IndexedDB

This example will show the end-to-end flow in a browser environment.

- **Create `examples/web` directory:** This directory will contain the web example.
- **`index.html`:** A simple HTML page with inputs for password, salt, keywords, and document ID, and buttons to trigger actions.
- **`main.js`:** This script will:
    - Load and instantiate the WASM module.
    - Create a `WasmVault` instance.
    - Handle UI events to call the `WasmVault` methods.
    - Display the results of the search operation.
- **`package.json`:** A `package.json` with scripts to build the WASM package and start a simple web server.

### 2. Native Rust Example with SQLite

This example will demonstrate how to use the SDK in a native Rust application with a SQLite database. This shows how to implement the `EncryptedStore` trait for a SQL database and how to use the SDK in a non-WASM context.

- **Create `examples/sqlite_store.rs`:** This file will contain the native Rust example.
- **Add `rusqlite`:** Add `rusqlite` to the `dev-dependencies` in `Cargo.toml`.
- **Implement `EncryptedStore` for `rusqlite::Connection`:** Create a new struct `SqliteStore` that wraps `rusqlite::Connection` and implements the `EncryptedStore` trait.
- **Example Logic:** The `main` function in the example will:
    - Create an in-memory SQLite database.
    - Create the necessary table to store the EDB entries.
    - Instantiate `PrivacyVault` with the `SqliteStore`.
    - Add a document with some keywords.
    - Search for one of the keywords and print the results.
    - This will demonstrate the core logic of the SDK and show that the server (in this case, the SQLite database) only ever sees encrypted data.
