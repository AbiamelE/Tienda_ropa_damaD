import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { UsuariosService } from './usuarios.service';
import { Usuario, Rol } from './usuariomodel';
import { NotifyService } from '../shared/notify.service';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './usuarios.component.html',
  styleUrls: ['./usuarios.component.scss']
})
export class UsuariosComponent implements OnInit {
  private api = inject(UsuariosService);
  private fb = inject(FormBuilder);
  notify = inject(NotifyService);
  
  // data
  usuarios = signal<Usuario[]>([]);
  roles = signal<Rol[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  usuarioPass = signal<null | Usuario>(null);
  verPwd = signal(false);
  verPwdCreate = signal(false);
  savingRoles = signal<Set<number>>(new Set<number>());

  // estado UI
  modoEdicion = signal<null | number>(null); // id en edición o null
  mostrarForm = signal(false);
  mostrarPass = signal<null | number>(null); // id para cambio pass
  usuarioSeleccionado = signal<null | Usuario>(null);
  panelRoles = signal<null | number>(null); // id del usuario para panel de roles
  asignados = signal<Set<number>>(new Set<number>());

  // forms
  formUsuario = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    activo: [true],
    password: [''] 
  });

  formPassword = this.fb.group({
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  ngOnInit(): void {
    this.cargar();
    this.api.roles().subscribe(r => this.roles.set(r));
  }

  cargar(): void {
    this.cargando.set(true);
    this.api.listar().subscribe({
      next: data => { this.usuarios.set(data); this.cargando.set(false); },
      error: err => { this.error.set(err?.error?.message ?? 'Error al cargar'); this.cargando.set(false); }
    });
  }

  // ---- Crear / Editar ----
    nuevo() {
        this.modoEdicion.set(null);
        this.formUsuario.reset({ nombre: '', email: '', activo: true, password: '' });
        const pwd = this.formUsuario.get('password');
        pwd?.setValidators([Validators.required, Validators.minLength(6)]);
        pwd?.updateValueAndValidity();
        this.verPwdCreate.set(false);
        this.mostrarForm.set(true);
    }

    editar(u: Usuario) {
        this.modoEdicion.set(u.id ?? null);
        this.formUsuario.reset({ nombre: u.nombre, email: u.email, activo: u.activo ?? true, password: '' });
        const pwd = this.formUsuario.get('password');
        pwd?.clearValidators();
        pwd?.updateValueAndValidity();
        this.verPwdCreate.set(false);
        this.mostrarForm.set(true);
    }

    guardar() {
        if (this.formUsuario.invalid) {
            this.formUsuario.markAllAsTouched();
            this.notify.warn('Revisa los campos requeridos');
            return;
        }

        const { nombre, email, activo, password } = this.formUsuario.value;

        if (this.modoEdicion() == null) {
            this.api.crear({ nombre: nombre!, email: email!, activo: activo! }, String(password)).subscribe({
            next: _ => { this.mostrarForm.set(false); this.notify.success('Usuario creado'); this.cargar(); },
            error: e => this.notify.error(e?.error?.message ?? 'No se pudo crear')
            });
        } else {
            const id = this.modoEdicion()!;
            this.api.actualizar(id, { nombre: nombre!, email: email!, activo: activo! }).subscribe({
            next: _ => { this.mostrarForm.set(false); this.notify.success('Cambios guardados'); this.cargar(); },
            error: e => this.notify.error(e?.error?.message ?? 'No se pudo actualizar')
            });
        }
    }

  cancelarForm() { this.mostrarForm.set(false); }

  // ---- Eliminar ----
  async eliminar(u: Usuario) {
    if (!u.id) return;
    const ok = await this.notify.confirm(
      `¿Desea eliminar al usuario: ${u.nombre}?`,
      { okText: 'Eliminar', cancelText: 'Cancelar', title: 'Eliminar usuario' }
    );
    if (!ok) return;

    this.api.eliminar(u.id).subscribe({
      next: _ => { this.notify.success('Usuario eliminado'); this.cargar(); },
      error: e => this.notify.error(e?.error?.message ?? 'No se pudo eliminar')
    });
  }

  // ---- Cambio de contraseña ----
  abrirPass(u: Usuario) {
    this.usuarioPass.set(u);
    this.mostrarPass.set(u.id!);
    this.formPassword.reset({ password: '' });
    this.verPwd.set(false);
  }

  guardarPass() {
    const id = this.mostrarPass();
    const pwd = this.formPassword.value.password ?? '';
    if (!id) return;
    if (this.formPassword.invalid) { this.formPassword.markAllAsTouched(); return; }

    this.api.actualizarPassword(id, pwd).subscribe({
      next: _ => {
        this.mostrarPass.set(null);
        this.notify.success('Password actualizado'); 
      },
      error: e => this.notify.error(e?.error?.message ?? 'No se pudo actualizar el password')
    });
  }

  // ---- Roles por usuario ----
  abrirRoles(u: Usuario) {
    this.panelRoles.set(u.id!);
    this.usuarioSeleccionado.set(u);

    this.api.rolesIdsDeUsuario(u.id!).subscribe({
        next: ids => this.asignados.set(new Set(ids)),
        error: _ => { this.asignados.set(new Set()); this.notify.error('No se pudieron cargar los roles'); }
    });
  }

  cerrarRoles() {
    this.panelRoles.set(null);
    this.usuarioSeleccionado.set(null);
    this.asignados.set(new Set());
  }

  toggleRol(idRol: number) {
    const u = this.usuarioSeleccionado();
    if (!u?.id) return;

    const saving = new Set(this.savingRoles());
    if (saving.has(idRol)) return;
    saving.add(idRol);
    this.savingRoles.set(saving);

    const set = new Set(this.asignados());
    const yaTiene = set.has(idRol);

    const liberar = () => {
        saving.delete(idRol);
        this.savingRoles.set(saving);
    };

    if (yaTiene) {
        set.delete(idRol);
        this.asignados.set(set);

        this.api.quitarRol(u.id, idRol).subscribe({
        next: () => { this.notify.success('Rol quitado'); liberar(); },
        error: () => { set.add(idRol); this.asignados.set(set); this.notify.error('No se pudo quitar el rol'); liberar(); }
        });
    } else {
        set.add(idRol);
        this.asignados.set(set);

        this.api.asignarRol(u.id, idRol).subscribe({
        next: () => { this.notify.success('Rol asignado'); liberar(); },
        error: () => { set.delete(idRol); this.asignados.set(set); this.notify.error('No se pudo asignar el rol'); liberar(); }
        });
    }
  }

  cerrarPass() {
    this.mostrarPass.set(null);
    this.usuarioPass.set(null);
    this.verPwd.set(false);
  }

  toggleVerPwd() { this.verPwd.set(!this.verPwd()); }
}
