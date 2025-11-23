'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

interface Recipe {
  id: number
  name: string
  ingredients: string
  created_at?: string
}

export default function Home() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchRecipes = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setRecipes(data || [])
    } catch (error) {
      console.error('Error fetching recipes:', error)
      alert('Error fetching recipes. Please check your Supabase connection.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRecipes()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!name.trim() || !ingredients.trim()) {
      alert('Please fill in both name and ingredients')
      return
    }

    try {
      setSubmitting(true)
      const { error } = await supabase
        .from('recipes')
        .insert([{ name: name.trim(), ingredients: ingredients.trim() }])

      if (error) throw error

      // Reset form
      setName('')
      setIngredients('')
      
      // Refresh recipes list
      await fetchRecipes()
    } catch (error) {
      console.error('Error adding recipe:', error)
      alert('Error adding recipe. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-black dark:text-zinc-50 mb-8">
          Recipe App
        </h1>

        {/* Add Recipe Form */}
        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
            Add New Recipe
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2"
              >
                Recipe Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Chocolate Cake"
                disabled={submitting}
              />
            </div>
            <div>
              <label
                htmlFor="ingredients"
                className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2"
              >
                Ingredients
              </label>
              <textarea
                id="ingredients"
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                rows={4}
                className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 2 cups flour, 1 cup sugar, 3 eggs..."
                disabled={submitting}
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? 'Adding...' : 'Add Recipe'}
            </button>
          </form>
        </div>

        {/* Recipes List */}
        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
            Recipes
          </h2>
          {loading ? (
            <p className="text-zinc-600 dark:text-zinc-400">Loading recipes...</p>
          ) : recipes.length === 0 ? (
            <p className="text-zinc-600 dark:text-zinc-400">No recipes yet. Add one above!</p>
          ) : (
            <div className="space-y-4">
              {recipes.map((recipe) => (
                <div
                  key={recipe.id}
                  className="border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  <h3 className="text-xl font-semibold text-black dark:text-zinc-50 mb-2">
                    {recipe.name}
                  </h3>
                  <p className="text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap">
                    {recipe.ingredients}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
