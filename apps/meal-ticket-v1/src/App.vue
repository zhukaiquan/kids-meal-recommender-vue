<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { dispatchAction } from './app-state'
import { loadState, saveState } from './store'
import { renderApp } from './ui'
import type { Action, MealState, MealType } from './types'

const rootRef = ref<HTMLElement | null>(null)
const state = ref<MealState>(loadState())

function dispatch(action: Action) {
  state.value = dispatchAction(state.value, action)
  saveState(state.value)
}

function handleClick(event: MouseEvent) {
  const target = (event.target as HTMLElement).closest('[data-action]') as HTMLElement | null
  if (!target) return
  const action = target.dataset.action
  if (action === 'selectMeal') dispatch({ type: 'selectMeal', mealType: target.dataset.mealType as MealType })
  if (action === 'home') dispatch({ type: 'home' })
  if (action === 'showContext') dispatch({ type: 'showContext' })
  if (action === 'drawMeal') dispatch({ type: 'drawMeal' })
  if (action === 'rerollMeal') dispatch({ type: 'rerollMeal' })
  if (action === 'replaceSlot') dispatch({ type: 'replaceSlot', slotId: target.dataset.slotId as string })
  if (action === 'confirmMeal') dispatch({ type: 'confirmMeal' })
  if (action === 'openConfig') dispatch({ type: 'openConfig' })
  if (action === 'saveProfileForm') {
    // 表单读取逻辑仍放在 ui.ts，App.vue 负责拿到完整 profile 后 dispatch
    const form = rootRef.value?.querySelector('[data-config-form]') as HTMLFormElement | null
    if (!form) return
    const enabledMeals = [...form.querySelectorAll('input[name="enabledMeals"]:checked')].map(
      (input) => (input as HTMLInputElement).value
    ) as MealType[]
    const allergies = [...form.querySelectorAll('input[name="allergies"]:checked')].map(
      (input) => (input as HTMLInputElement).value
    )
    const otherText = (form.querySelector('input[name="avoidOther"]') as HTMLInputElement).value.trim()
    dispatch({
      type: 'saveProfile',
      profile: {
        ...state.value.profile,
        enabledMeals: enabledMeals.length ? enabledMeals : state.value.profile.enabledMeals,
        allergies,
        defaultMaxMinutesByMeal: {
          breakfast: Number((form.querySelector('input[name="time-breakfast"]') as HTMLInputElement).value),
          lunch: Number((form.querySelector('input[name="time-lunch"]') as HTMLInputElement).value),
          dinner: Number((form.querySelector('input[name="time-dinner"]') as HTMLInputElement).value)
        },
        defaultTemplateByMeal: {
          breakfast: (form.querySelector('select[name="template-breakfast"]') as HTMLSelectElement).value,
          lunch: (form.querySelector('select[name="template-lunch"]') as HTMLSelectElement).value,
          dinner: (form.querySelector('select[name="template-dinner"]') as HTMLSelectElement).value
        },
        otherInputs: otherText ? [{ field: 'avoidItems', text: otherText, normalizedTags: [] }] : []
      }
    })
  }
}

onMounted(() => {
  if (!rootRef.value) return
  rootRef.value.addEventListener('click', handleClick)
})
</script>

<template>
  <section
    id="appRoot"
    ref="rootRef"
    class="app-screen"
    aria-live="polite"
    v-html="renderApp(state)"
  ></section>
</template>
