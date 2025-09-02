import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import styles from '../styles/schools.module.css';

export default function AddSchool() {
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset, watch } = useForm({
    defaultValues: { name: '', address: '', city: '', state: '', contact: '', email_id: '' }
  });
  const [serverMsg, setServerMsg] = useState(null);

  const onSubmit = async (values) => {
    setServerMsg(null);

    let imagePayload = null;
    const file = values.image?.[0];
    if (file) {
      if (!/^image\//.test(file.type)) {
        setServerMsg('Please upload a valid image file.');
        return;
      }
      if (file.size > 7 * 1024 * 1024) {
        setServerMsg('Image size must be under 7MB.');
        return;
      }
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
      imagePayload = { fileName: file.name, dataUrl };
    }

    const payload = { ...values, contact: values.contact || null, image: imagePayload, imageUrl: values.imageUrl || null };

    const res = await fetch('/api/schools', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setServerMsg(data.message || 'Failed to save school.');
      return;
    }
    setServerMsg('School saved successfully.');
    reset();
  };

  const selectedFile = watch('image');
  let previewUrl = null;
  if (selectedFile && selectedFile.length > 0) {
    previewUrl = URL.createObjectURL(selectedFile[0]);
  }

  return (
    <>
      <header className={styles.appHeader}>
        <nav className={styles.navBar}>
          <Link href="/" className={styles.brand}>School Manager</Link>
          <div className={styles.navLinks}>
            <Link href="/addSchool" className={styles.linkButton}>Add School</Link>
            <Link href="/showSchools" className={styles.linkButton}>View Schools</Link>
          </div>
        </nav>
      </header>

      <section className={styles.heroBanner}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>Add a School</h1>
          <p className={styles.heroSubtitle}>Enter details and upload a cover image. All fields validate automatically.</p>
        </div>
      </section>

      <div className={styles.pageWrapper}>
        <div className={styles.formSection}>
          <h2 className={styles.pageTitle}>School details</h2>
          <form className={styles.formCard} onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className={styles.gridTwoCols}>
            <div className={styles.formField}>
              <label className={styles.label}>School Name</label>
              <input className={styles.input} type="text" placeholder="e.g., Green Valley High" {...register('name', { required: 'Name is required' })} />
              {errors.name && <span className={styles.errorText}>{errors.name.message}</span>}
            </div>
            <div className={styles.formField}>
              <label className={styles.label}>Email</label>
              <input className={styles.input} type="email" placeholder="e.g., info@school.edu" {...register('email_id', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' } })} />
              {errors.email_id && <span className={styles.errorText}>{errors.email_id.message}</span>}
            </div>
          </div>

          <div className={styles.gridTwoCols}>
            <div className={styles.formField}>
              <label className={styles.label}>City</label>
              <input className={styles.input} type="text" placeholder="City" {...register('city', { required: 'City is required' })} />
              {errors.city && <span className={styles.errorText}>{errors.city.message}</span>}
            </div>
            <div className={styles.formField}>
              <label className={styles.label}>State</label>
              <input className={styles.input} type="text" placeholder="State" {...register('state', { required: 'State is required' })} />
              {errors.state && <span className={styles.errorText}>{errors.state.message}</span>}
            </div>
          </div>

          <div className={styles.formField}>
            <label className={styles.label}>Address</label>
            <input className={styles.input} type="text" placeholder="Street, Area" {...register('address', { required: 'Address is required' })} />
            {errors.address && <span className={styles.errorText}>{errors.address.message}</span>}
          </div>

          <div className={styles.gridTwoCols}>
            <div className={styles.formField}>
              <label className={styles.label}>Contact Number</label>
              <input className={styles.input} type="tel" placeholder="e.g., 9998887777" {...register('contact', { pattern: { value: /^[0-9]{7,15}$/ , message: 'Enter 7-15 digits' } })} />
              {errors.contact && <span className={styles.errorText}>{errors.contact.message}</span>}
            </div>
            <div className={styles.formField}>
              <label className={styles.label}>School Image</label>
              <input className={styles.inputFile} type="file" accept="image/*" {...register('image')} />
              <small className={styles.helpText}>Or provide an image URL below</small>
              <input className={styles.input} type="url" placeholder="https://example.com/photo.jpg" {...register('imageUrl', { pattern: { value: /^https?:\/\//i, message: 'Enter a valid http(s) URL' } })} />
              {errors.imageUrl && <span className={styles.errorText}>{errors.imageUrl.message}</span>}
            </div>
          </div>

          {previewUrl && (
            <div className={styles.imagePreviewWrapper}>
              <img className={styles.imagePreview} src={previewUrl} alt="Selected preview" />
            </div>
          )}

          {!previewUrl && watch('imageUrl') && /^https?:\/\//i.test(watch('imageUrl')) && (
            <div className={styles.imagePreviewWrapper}>
              <img className={styles.imagePreview} src={watch('imageUrl')} alt="URL preview" />
            </div>
          )}

          <button className={styles.primaryButton} type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save School'}
          </button>

          {serverMsg && <p className={styles.serverMessage}>{serverMsg}</p>}
        </form>
        </div>
      </div>
    </>
  );
}
