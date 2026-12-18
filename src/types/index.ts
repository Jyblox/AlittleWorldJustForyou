/** Shared domain types for "A Little World Made for You". 
 *  Expand these as screens and features are implemented. */

export type AppScreen = 'home'

export interface NavItem {
  id: AppScreen
  label: string
}
