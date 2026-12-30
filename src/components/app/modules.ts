import { Home, LayoutDashboard, ShoppingCart, ClipboardCheck, Undo2, FileWarning, Truck, TrendingUp, Boxes, Sparkles, Zap, FileText, Plug, Users, Settings, LifeBuoy, MessagesSquare } from "lucide-react";

export const modules = [
  { slug: "", name: "Inicio", icon: Home },
  { slug: "dashboard", name: "Dashboard", icon: LayoutDashboard },
  { slug: "pedidos", name: "Pedidos", icon: ShoppingCart },
  { slug: "confirmacion", name: "Confirmar pedido", icon: ClipboardCheck },
  { slug: "seguimiento", name: "Seguimiento de pedidos", icon: MessagesSquare },
  { slug: "devoluciones", name: "Devoluciones", icon: Undo2 },
  { slug: "reclamaciones", name: "Reclamaciones", icon: FileWarning },
  { slug: "transportadoras", name: "Transportadoras", icon: Truck },
  { slug: "rentabilidad", name: "Rentabilidad", icon: TrendingUp },
  { slug: "inventario", name: "Inventario", icon: Boxes },
  { slug: "inteligencia", name: "Inteligencia artificial", icon: Sparkles },
  { slug: "automatizaciones", name: "Automatizaciones", icon: Zap },
  { slug: "informes", name: "Informes", icon: FileText },
  { slug: "integraciones", name: "Integraciones", icon: Plug },
  { slug: "equipo", name: "Usuarios y equipos", icon: Users },
  { slug: "soporte", name: "Soporte", icon: LifeBuoy },
  { slug: "configuracion", name: "Configuración", icon: Settings },
];
