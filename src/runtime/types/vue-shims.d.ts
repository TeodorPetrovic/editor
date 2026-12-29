declare module '*.vue?blokkliEditing=true' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent
  export default component
}
