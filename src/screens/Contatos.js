import React, { useEffect, useState } from 'react'
import { Alert, Button, FlatList, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native'
import { supabase } from '../services/supabase'

const db = supabase.from('contatos')

export default function Contatos() {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [editandoId, setEditandoId] = useState(null)
  const [contatos, setContatos] = useState([])

  useEffect(() => { 
    importarDaApi()
  }, [])

  // busca do supabase
  async function buscar() {
    const { data } = await db.select('*').order('id', { ascending: false })
    setContatos(data)
  }

  // importa da API REST e salva no supabase
  async function importarDaApi() {
    const response = await fetch('https://jsonplaceholder.typicode.com/users')
    const users = await response.json()
    for (const user of users) {
      await db.insert({ nome: user.name, email: user.email })
    }
    buscar()
  }

  // CREATE
  async function adicionar() {
    if (!nome.trim() || !email.trim()) return Alert.alert('Atenção', 'Preencha todos os campos')
    await db.insert({ nome, email })
    setNome('')
    setEmail('')
    buscar()
  }

  // UPDATE - prepara o formulário com os dados do contato
  function editar(contato) {
    setEditandoId(contato.id)
    setNome(contato.nome)
    setEmail(contato.email)
  }

  // UPDATE - salva no banco
  async function salvarEdicao() {
    if (!nome.trim() || !email.trim()) return Alert.alert('Atenção', 'Preencha todos os campos')
    await db.update({ nome, email }).eq('id', editandoId)
    setEditandoId(null)
    setNome('')
    setEmail('')
    buscar()
  }

  // DELETE
  async function excluir(id) {
    await db.delete().eq('id', id)
    buscar()
  }

  return (
    <SafeAreaView style={s.container}>
      <Text style={s.titulo}>Contatos</Text>

      <TextInput style={s.input} placeholder="Nome..." value={nome} onChangeText={setNome} />
      <TextInput style={s.input} placeholder="Email..." value={email} onChangeText={setEmail} />

      {editandoId ? (
        <Button title="Salvar Edição" onPress={salvarEdicao} />
      ) : (
        <Button title="Adicionar" onPress={adicionar} />
      )}

      <FlatList
        data={contatos}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <View style={s.item}>
            <Text style={s.nome}>{item.nome}</Text>
            <Text style={s.email}>{item.email}</Text>
            <View style={s.botoes}>
              <Button title="Editar" onPress={() => editar(item)} />
              <Button title="Excluir" onPress={() => excluir(item.id)} color="red" />
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#999', padding: 10, marginBottom: 10, borderRadius: 6 },
  item: { marginTop: 15, padding: 10, borderWidth: 1, borderColor: '#ddd', borderRadius: 6 },
  nome: { fontSize: 18, fontWeight: 'bold' },
  email: { fontSize: 14, color: '#666', marginBottom: 10 },
  botoes: { flexDirection: 'row', justifyContent: 'space-between' }
})