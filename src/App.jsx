import { useEffect, useMemo, useState } from "react";
import { createItem, getHealth, getItemById, listItems } from "./api.js";

const initialStatus = { state: "idle", message: "" };

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("pt-BR");
};

export default function App() {
  const [health, setHealth] = useState(initialStatus);
  const [items, setItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [formName, setFormName] = useState("");
  const [createStatus, setCreateStatus] = useState(initialStatus);
  const [queryId, setQueryId] = useState("1");
  const [queriedItem, setQueriedItem] = useState(null);
  const [queryStatus, setQueryStatus] = useState(initialStatus);

  const statusClass = useMemo(() => {
    if (health.state === "ok") return "pill ok";
    if (health.state === "error") return "pill error";
    return "pill";
  }, [health.state]);

  const loadItems = async () => {
    setLoadingItems(true);
    try {
      const data = await listItems();
      setItems(data);
    } catch (err) {
      setCreateStatus({ state: "error", message: err.message });
    } finally {
      setLoadingItems(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const data = await getHealth();
        setHealth({ state: "ok", message: data.status || "ok" });
      } catch (err) {
        setHealth({ state: "error", message: err.message });
      }
    };
    init();
    loadItems();
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!formName.trim()) {
      setCreateStatus({ state: "error", message: "Informe um nome válido." });
      return;
    }

    setCreateStatus({ state: "loading", message: "Criando item..." });
    try {
      await createItem(formName.trim());
      setFormName("");
      setCreateStatus({ state: "ok", message: "Item criado com sucesso." });
      await loadItems();
    } catch (err) {
      setCreateStatus({ state: "error", message: err.message });
    }
  };

  const handleQuery = async (event) => {
    event.preventDefault();
    if (!queryId.trim()) {
      setQueryStatus({ state: "error", message: "Informe um ID." });
      return;
    }

    setQueryStatus({ state: "loading", message: "Buscando item..." });
    try {
      const data = await getItemById(queryId.trim());
      setQueriedItem(data);
      setQueryStatus({ state: "ok", message: "Item encontrado." });
    } catch (err) {
      setQueriedItem(null);
      setQueryStatus({ state: "error", message: err.message });
    }
  };

  return (
    <div className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">Massinha UI</p>
          <h1>Catálogo de Itens</h1>
          <p className="subtitle">
            Integração com as rotas do backend via Express + SQLite.
          </p>
        </div>
        <div className={statusClass}>
          <span>Health</span>
          <strong>{health.message || "--"}</strong>
        </div>
      </header>

      <section className="grid">
        <div className="card">
          <h2>Criar item</h2>
          <form onSubmit={handleCreate} className="form">
            <label>
              Nome do item
              <input
                type="text"
                value={formName}
                onChange={(event) => setFormName(event.target.value)}
                placeholder="Ex.: Massinha azul"
              />
            </label>
            <button type="submit">Salvar</button>
          </form>
          {createStatus.message && (
            <p className={`status ${createStatus.state}`}>{createStatus.message}</p>
          )}
        </div>

        <div className="card">
          <h2>Buscar por ID</h2>
          <form onSubmit={handleQuery} className="form">
            <label>
              ID
              <input
                type="number"
                min="1"
                value={queryId}
                onChange={(event) => setQueryId(event.target.value)}
              />
            </label>
            <button type="submit">Buscar</button>
          </form>
          {queryStatus.message && (
            <p className={`status ${queryStatus.state}`}>{queryStatus.message}</p>
          )}
          {queriedItem && (
            <div className="item-details">
              <p>
                <strong>ID:</strong> {queriedItem.id}
              </p>
              <p>
                <strong>Nome:</strong> {queriedItem.name}
              </p>
              <p>
                <strong>Criado em:</strong> {formatDate(queriedItem.created_at)}
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="card list">
        <div className="list-header">
          <h2>Lista de itens</h2>
          <button type="button" onClick={loadItems} disabled={loadingItems}>
            {loadingItems ? "Atualizando..." : "Atualizar"}
          </button>
        </div>
        {items.length === 0 ? (
          <p className="empty">Nenhum item ainda. Crie o primeiro!</p>
        ) : (
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <span>ID {item.id}</span>
                </div>
                <span className="date">{formatDate(item.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
