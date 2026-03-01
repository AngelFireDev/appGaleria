import { Component, OnInit } from '@angular/core';
import { Camera, DestinationType, EncodingType } from '@awesome-cordova-plugins/camera/ngx';
import { File } from '@awesome-cordova-plugins/file/ngx';
import { SQLite } from '@awesome-cordova-plugins/sqlite/ngx';
import { WebView } from '@awesome-cordova-plugins/ionic-webview/ngx';


@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit{

  constructor(
    private camera: Camera,
    private file: File,
    private sqlite: SQLite,
    private webView: WebView
  ) {}

  async ngOnInit() {
    const db = await this.sqlite.create({
      name: 'database.db', 
      location: 'default' 
    }); 
    const res = await db.executeSql('SELECT path FROM fotos', []);
    this.fotos = [];
    for (let i = 0; i < res.rows.length; i++) { 
      this.fotos.push(res.rows.item(i).path); 
    }
  }

  fotos: string[] = [];

  public async addNewPhoto() {
    const foto = await this.camera.getPicture({
      destinationType: this.camera.DestinationType.FILE_URI,
      encodingType: this.camera.EncodingType.JPEG,
      mediaType: this.camera.MediaType.PICTURE
    });
    const base64 = this.webView.convertFileSrc(foto);
    this.fotos.push(base64);
    console.log("Foto Tomada", base64);

    this.sqlite.create({
      name: 'database.db',
      location: 'default'
    }).then((db) => {
      db.executeSql('CREATE TABLE IF NOT EXISTS fotos(path TEXT)', []);
      db.executeSql('INSERT INTO fotos(path) VALUES (?)', [base64]);
    });
  } 

}
