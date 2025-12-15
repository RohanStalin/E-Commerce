import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { UserService } from '../../core/services/public/user.service';
import { AddressService } from '../../core/services/public/address.service';
import { Router } from '@angular/router';

import { ImageCropperComponent } from 'ngx-image-cropper';
import { SnackbarService } from '../../shared/snackbar/snackbar.service';
import { AuthService } from '../../core/services/auth.service';


@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ImageCropperComponent],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class ProfileComponent implements OnInit {

  user: any = null;
  addresses: any[] = [];
  loading = true;

  editingProfile = false;
  profileForm: any;
  passwordForm: any;
  addressForm: any;


  selectedAddress: any = null;


  cropping = false;
imageChangeEvent: any = '';
croppedImage: any = '';

uploadingAvatar = false;



  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private addressService: AddressService,
    private router: Router,
    private auth : AuthService,
    private cd: ChangeDetectorRef,
    private snackbar: SnackbarService
  ) {
    this.profileForm = this.fb.group({
      fullName: ['', Validators.required],
      username: ['', Validators.required]
    });

    this.passwordForm = this.fb.group({
      oldPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirm: ['', Validators.required]
    });

    this.addressForm = this.fb.group({
      fullName: ['', Validators.required],
      phone: ['', Validators.required],
      street: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      postalcode: ['', Validators.required],
      country: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.loadProfile();
    this.loadAddresses();
  }

  loadProfile() {
    this.userService.me().subscribe(res => {
      this.user = res;
      console.log(this.user);
      this.profileForm.patchValue({
        fullName: res.fullName,
        username: res.username
      });
      this.loading = false;
      this.cd.detectChanges();
    });
  }

  toggleEdit() {
    this.editingProfile = !this.editingProfile;
  }

  saveProfile() {
     console.log("SAVE PROFILE CALLED!");
    if (this.profileForm.invalid){
      console.log("FORM INVALID");
      return;
    }

     const payload = {
    fullName: this.profileForm.value.fullName,
    username: this.profileForm.value.username
  };

  console.log("PAYLOAD:", payload);

    this.userService.updateProfile(payload).subscribe({
      next: res => {
        this.snackbar.show("Profile updated!", "success");
        console.log("UPDATE RESPONSE:", res);
        this.user = res;
        this.editingProfile = false;
        this.cd.detectChanges();
      },
      error: () => this.snackbar.show("Failed to update profile.", "error")
    });
  }

 uploadAvatar(event: any) {
  this.imageChangeEvent = event;
  this.cropping = true;
}
imageCropped(event: any) {
  console.log("CROPPER EVENT:", event);
  this.croppedImage = event.blob;   // <-- Use blob, not base64
}



uploadCropped() {
  if (!this.croppedImage) {
    console.error("No cropped image found!");
    return;
  }
  this.uploadingAvatar = true;

  const file = new File([this.croppedImage], "avatar.png", {
    type: "image/png"
  });

  this.userService.uploadAvatar(file).subscribe({
    next: (res: any) => {
      this.user.avatarUrl = res.avatarUrl;

       this.auth.user.update(u => {
      if (!u) return u;
      return {
        ...u,
        avatar: res.avatarUrl
      };
    });

      this.cropping = false;
      this.uploadingAvatar = false;
      this.cd.markForCheck();
    },
    error: err => {
      console.error(err);
      this.uploadingAvatar = false;
    }
  });
}





cancelCrop() {
  this.cropping = false;
  this.imageChangeEvent = '';
  this.croppedImage = '';
}


  // PASSWORD CHANGE
  changePassword() {
    const { oldPassword, newPassword, confirm } = this.passwordForm.value;

    if (newPassword !== confirm) {
      this.snackbar.show("New passwords do not match", "warning");
      return;
    }

    this.userService.changePassword(oldPassword!, newPassword!).subscribe({
      next: () => {
        this.snackbar.show("Password changed successfully", "success");
        this.passwordForm.reset();
        this.cd.detectChanges();
      },
      error: () => this.snackbar.show("Failed to change password", "error")
    });
  }

  // ADDRESSES
  loadAddresses() {
    this.addressService.list().subscribe(res => 
      { 
        this.addresses = res; 
        this.cd.detectChanges(); 
      });
  }

  saveAddress() {
    if (this.addressForm.invalid) return;

    this.addressService.add(this.addressForm.value).subscribe({
      next: res => {
        this.addressForm.reset();
        this.loadAddresses();
        this.cd.detectChanges();
      },
      error: () => this.snackbar.show("Failed to add address", "error")
    });
  }

  deleteAddress(id: number) {
    if (!confirm("Delete this address?")) return;

    this.addressService.delete(id).subscribe({
      next: () => {
        this.loadAddresses();
        this.cd.detectChanges();
      },
      error: () => this.snackbar.show("Failed to delete address", "error")
    });
  }
}
