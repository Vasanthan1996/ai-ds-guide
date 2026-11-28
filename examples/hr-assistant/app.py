"""Streamlit chat UI for the HR assistant.  Run:  streamlit run app.py"""
import streamlit as st

from rag_core import HandbookRAG

st.set_page_config(page_title="Kaveri HR Assistant", page_icon="🧑‍💼", layout="centered")


@st.cache_resource                                  # build the index once per server process
def get_rag():
    return HandbookRAG()


rag = get_rag()
st.title("🧑‍💼 Kaveri HR Assistant")
st.caption("Answers come only from the employee handbook, with sources. Generator: "
           + ("Claude" if rag.client else "offline extractive demo"))

if "history" not in st.session_state:
    st.session_state.history = []

for turn in st.session_state.history:               # replay the conversation on every rerun
    with st.chat_message("user"):
        st.markdown(turn["question"])
    with st.chat_message("assistant"):
        st.markdown(turn["answer"])
        with st.expander(f"Sources ({len(turn['sources'])})"):
            for s in turn["sources"]:
                st.markdown(f"**[{s['id']}] {s['doc_id']} › {s['section']}** — score {s['score']}")
                st.caption(s["text"][:300])

if question := st.chat_input("Ask about leave, travel, IT security, payroll…"):
    with st.spinner("Searching the handbook…"):
        answer = rag.ask(question)
    st.session_state.history.append({"question": question, "answer": answer.text, "sources": answer.sources})
    st.rerun()
