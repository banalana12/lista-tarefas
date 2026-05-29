import React, { useEffect, useState } from 'react'
import { Alert, Button, FlatList, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { supabase } from '../services/supabase'

export default function Home() {
  const [titulo, setTitulo] = useState('')
  const [tarefas, setTarefas] = useState([])

  useEffect(() => { buscarTarefas() }, [])

  async function buscarTarefas() {
    const { data, error } = await supabase
      .from('tarefas')
      .select('*')
      .order('id', { ascending: false })
    if (error) return Alert.alert('Erro', 'Não foi possível buscar as tarefas')
    setTarefas(data)
  }

  async function adicionarTarefa() {
    if (!titulo.trim()) return Alert.alert('Atenção', 'Digite uma tarefa')
    const { error } = await supabase
      .from('tarefas')
      .insert({ titulo, concluido: false })
    if (error) return Alert.alert('Erro', 'Não foi possível adicionar a tarefa')
    setTitulo('')
    buscarTarefas()
  }

  async function alternarConcluido(tarefa) {
    const { error } = await supabase
      .from('tarefas')
      .update({ concluido: !tarefa.concluido })
      .eq('id', tarefa.id)
    if (error) return Alert.alert('Erro', 'Não foi possível atualizar a tarefa')
    buscarTarefas()
  }

  async function excluirTarefa(id) {
    const { error } = await supabase
      .from('tarefas')
      .delete()
      .eq('id', id)
    if (error) return Alert.alert('Erro', 'Não foi possível excluir a tarefa')
    buscarTarefas()
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titulo}>Lista de Tarefas</Text>
      <TextInput
        style={styles.input}
        placeholder="Nova tarefa..."
        value={titulo}
        onChangeText={setTitulo}
      />
      <Button title="Adicionar" onPress={adicionarTarefa} />
      <FlatList
        data={tarefas}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <TouchableOpacity onPress={() => alternarConcluido(item)}>
              <Text style={[styles.textoTarefa, item.concluido && styles.tarefaConcluida]}>
                {item.titulo}
              </Text>
            </TouchableOpacity>
            <Button title="Excluir" onPress={() => excluirTarefa(item.id)} />
          </View>
        )}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#999', padding: 10, marginBottom: 10, borderRadius: 6 },
  item: { marginTop: 15, padding: 10, borderWidth: 1, borderColor: '#ddd', borderRadius: 6 },
  textoTarefa: { fontSize: 18, marginBottom: 10 },
  tarefaConcluida: { textDecorationLine: 'line-through', color: '#777' }
})