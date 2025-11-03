import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

export interface Participante {
  nombre: string;
  elegido: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'app-sorteo';
  participantes: Participante[] = [];
  formParticipantes!: FormGroup;
  formGrupos!: FormGroup;
  mensajeDistribucion: string = '';
  distribucion: string[][] | null = null;
  contadorBolilla: number = 0;
  participantesTemp: Participante[] | null = null;
  caracterVacio: string = '**********';

  constructor(private fb: FormBuilder) { }

  ngOnInit(): void {
    this.initFormBuilder();
  }

  addParticipante(): void {
    if (!this.formParticipantes.valid) {
      return;
    }

    const nuevoParticipante: string = this.participanteForm.value;
    this.participantes.push({
      nombre: nuevoParticipante,
      elegido: false
    });
    this.formParticipantes.reset();
    this.reiniciarDistribucion();
  }

  distribuirGrupos(): void {
    this.mensajeDistribucion = '';
    const numeroParticipantes: number = this.participantes.length;
    const integrantesPorGrupo: number = Number(this.grupoForm.value);

    if (integrantesPorGrupo < 2) {
      this.mensajeDistribucion = 'No se permiten grupos de menos de 2 personas.';
      return;
    }

    if (numeroParticipantes < 2) {
      this.mensajeDistribucion = 'Se necesitan al menos 2 participantes para formar grupos.';
      return;
    }

    let grupos: number[] = [];
    let restantes = numeroParticipantes;

    while (restantes > 0) {
      if (restantes === 1) {
        grupos[grupos.length - 1] += 1;
        restantes = 0;
      } else if (restantes === 3 && integrantesPorGrupo > 2) {
        grupos.push(3);
        restantes -= 3;
      } else if (restantes === 3 && integrantesPorGrupo === 2) {
        grupos.push(3);
        restantes -= 3;
      } else if (restantes >= integrantesPorGrupo) {
        grupos.push(integrantesPorGrupo);
        restantes -= integrantesPorGrupo;
      } else if (restantes === 2) {
        grupos.push(2);
        restantes -= 2;
      } else {
        grupos.push(restantes);
        restantes = 0;
      }
    }

    this.crearDistribucion(grupos);
  }

  eliminarParticipante(index: number): void {
    this.participantes.splice(index, 1);
    this.reiniciarDistribucion();
  }

  elegirParticipante(): void {
    if (this.participantes.length === 0) {
      this.mensajeDistribucion = 'No hay participantes en lista.';
      return;
    }

    if (this.distribucion === null) {
      this.mensajeDistribucion = 'Primero debe generar una distribución.';
      return;
    }

    if (this.participantesTemp !== null && this.participantesTemp.length === 0) {
      this.mensajeDistribucion = 'Ya se contabilizaron a todos los participantes.';
      return;
    }

    if (this.participantesTemp === null) {
      this.participantesTemp = [...this.participantes];
    }

    let contadorIndice: number = 0;
    let encontrado: boolean = false;
    
    for (let i = 0; i < this.distribucion.length; i++) {
      const grupo: string[] = this.distribucion[i];
      for (let j = 0; j < grupo.length; j++) {
        if (this.contadorBolilla === contadorIndice) {
          if (this.participantesTemp.length === 1) {
            const numbreBolilla: string = this.participantesTemp[0].nombre;
            this.participantesTemp[0].elegido = true;
            this.distribucion[i][j] = numbreBolilla;
            this.participantesTemp = [];
          } else {
            const n: number = this.participantesTemp.length - 1;
            const aleatorio = Math.floor(Math.random() * (n + 1));
            const nombreBolilla: string = this.participantesTemp[aleatorio].nombre;
            this.participantesTemp[aleatorio].elegido = true;
            this.distribucion[i][j] = nombreBolilla;
            this.participantesTemp.splice(aleatorio, 1);
          }

          this.contadorBolilla = contadorIndice + 1;
          encontrado = true;
          break;
        } else {
          contadorIndice++;
        }
      }

      if (encontrado) {
        break;
      }
    }

    this.ordenarListaParticipantes();
  }

  reiniciarConteo(): void {
    this.mensajeDistribucion = '';
    this.contadorBolilla = 0;
    this.participantesTemp = null;

    if (this.distribucion) {
      for (let i = 0; i < this.distribucion.length; i++) {
        const grupo: string[] = this.distribucion[i];
        for (let j = 0; j < grupo.length; j++) {
          this.distribucion[i][j] = this.caracterVacio;
        }
      }
    }

    this.participantes.forEach(s => s.elegido = false);
  }

  private aplicarTrampita(): void {
    
  }

  private reiniciarDistribucion(): void {
    this.mensajeDistribucion = '';
    this.distribucion = null;
    this.contadorBolilla = 0;
    this.participantesTemp = null;
    this.participantes.forEach(s => s.elegido = false);
  }

  private crearDistribucion(grupos: number[]): void {
    this.mensajeDistribucion = `Creando distribución...`;
    this.distribucion = null;
    this.participantesTemp = null;
    this.contadorBolilla = 0;
    const arreglosParticipantes: string[][] = [];

    for (let i = 0; i < grupos.length; i++) {
      const grupo: string[] = [];
      for (let j = 0 ; j < grupos[i]; j++) {
        grupo.push(this.caracterVacio);
      }

      arreglosParticipantes.push(grupo);
    }
    
    this.distribucion = arreglosParticipantes;
    this.mensajeDistribucion = ``;
  }

  private initFormBuilder(): void {
    this.formParticipantes = this.fb.group({
      participante: this.fb.control('', [Validators.required])
    });

    this.formGrupos = this.fb.group({
      grupo: this.fb.control(null, [Validators.required])
    });
  }

  private ordenarListaParticipantes(): void {
    this.participantes = [
      ...this.participantes.filter(s => s.elegido === false),
      ...this.participantes.filter(s => s.elegido === true)
    ]
  }

  get participanteForm(): FormControl { return this.formParticipantes.get('participante') as FormControl; }
  get grupoForm(): FormControl { return this.formGrupos.get('grupo') as FormControl; }
}
