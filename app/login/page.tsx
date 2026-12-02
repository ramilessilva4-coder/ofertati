import Link from "next/link";
import { signIn, signUp } from "@/app/auth/actions";

export const metadata = { title: "Iniciar sesión" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const params = await searchParams;
  return <main className="form-page"><div className="container" style={{maxWidth:500}}>
    <Link href="/" className="brand" style={{marginBottom:25,display:"inline-flex"}}><span className="brandmark">O</span> OfertaTI</Link>
    <div className="form-card">{params.error && <div className="error" style={{marginBottom:14}}>{params.error}</div>}{params.message && <div className="success" style={{marginBottom:14}}>{params.message}</div>}<div className="eyebrow"><span className="dot"/> Espacio de empresa</div><h1>Accede a tu cuenta</h1><p>Guarda tu perfil de proveedor y organiza las oportunidades que quieras revisar.</p>
      <form action={signIn} style={{marginTop:20}}><div className="field"><label htmlFor="email">Correo electrónico</label><input id="email" name="email" type="email" required autoComplete="email" placeholder="tu@empresa.cl"/></div><div className="field"><label htmlFor="password">Contraseña</label><input id="password" name="password" type="password" minLength={8} required autoComplete="current-password" placeholder="Mínimo 8 caracteres"/></div><button className="btn btn-primary" type="submit" style={{width:"100%"}}>Iniciar sesión</button></form>
      <div style={{borderTop:"1px solid #203a55",margin:"25px 0 18px"}}/>
      <h3 style={{fontSize:19,margin:"0 0 8px"}}>¿Primera vez en OfertaTI?</h3><p style={{fontSize:13}}>Crea una cuenta para configurar los antecedentes de tu empresa.</p>
      <form action={signUp}><div className="field"><label htmlFor="new-email">Correo de trabajo</label><input id="new-email" name="email" type="email" required autoComplete="email" placeholder="tu@empresa.cl"/></div><div className="field"><label htmlFor="new-password">Crear contraseña</label><input id="new-password" name="password" type="password" minLength={8} required autoComplete="new-password" placeholder="Mínimo 8 caracteres"/></div><button className="btn btn-secondary" type="submit" style={{width:"100%"}}>Crear cuenta gratuita</button></form>
      <p style={{fontSize:11,marginTop:18}}>Al registrarte aceptas nuestros <Link href="/terminos" style={{color:"#81b2ff"}}>términos</Link> y <Link href="/privacidad" style={{color:"#81b2ff"}}>política de privacidad</Link>.</p>
    </div>
  </div></main>;
}
