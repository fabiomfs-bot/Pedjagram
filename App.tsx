import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { toBase64, cropImage, triggerDownload, createAlbumGrid } from './utils/imageUtils';
import { generateStyledImage, generateDynamicPrompt } from './services/geminiService';
import { templates } from './constants';
import type { GeneratedImage, TemplatePrompt } from './types';

import Button from './components/Button';
import PhotoDisplay from './components/PhotoDisplay';
import LoadingCard from './components/LoadingCard';
import ErrorCard from './components/ErrorCard';
import ErrorNotification from './components/ErrorNotification';
import CameraModal from './components/CameraModal';
import RadioPill from './components/RadioPill';
import TemplateCard from './components/TemplateCard';
import AlbumDownloadButton from './components/AlbumDownloadButton';
import { IconUpload, IconSparkles, IconCamera, IconPlus, IconX } from './components/icons';

const App = () => {
    // Core state
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSettingUp, setIsSettingUp] = useState(false);
    const [isDownloadingAlbum, setIsDownloadingAlbum] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const resultsRef = useRef<HTMLDivElement>(null);

    // Template state
    const [template, setTemplate] = useState<string | null>(null);
    const [currentAlbumStyle, setCurrentAlbumStyle] = useState('');

    // Hair Styler State
    const [hairColors, setHairColors] = useState<string[]>([]);
    const [selectedHairStyles, setSelectedHairStyles] = useState<string[]>([]);
    const [customHairStyle, setCustomHairStyle] = useState('');
    const [isCustomHairActive, setIsCustomHairActive] = useState(false);

    // Style Lookbook State
    const [lookbookStyle, setLookbookStyle] = useState('');
    const [customLookbookStyle, setCustomLookbookStyle] = useState('');

    // Headshot-specific state
    const [headshotExpression, setHeadshotExpression] = useState('Sorriso Amigável');
    const [headshotPose, setHeadshotPose] = useState('Olhando para Frente');

    const getModelInstruction = (templateId: string, prompt: TemplatePrompt, options: any) => {
        const {
            headshotExpression, headshotPose,
            currentAlbumStyle,
            hairColors,
            lookbookStyle, customLookbookStyle
        } = options;
    
        switch (templateId) {
            case 'decades':
                return `A prioridade máxima é extrair as características faciais exatas da pessoa na foto de referência. IGNORE COMPLETAMENTE as roupas, o corpo e o fundo da foto original. Recrie a pessoa em uma nova cena, gerando um corpo, roupas, acessórios e penteado que sejam autenticamente representativos do seguinte estilo de época: ${prompt.base}. É crucial que a proporção entre a cabeça e o corpo seja natural e anatomicamente correta. A imagem final deve ser uma fotografia fotorrealista e de alta qualidade que pareça ter sido genuinamente tirada naquela década, com a granulação de filme e a ciência de cores apropriadas.`;
            case 'impossibleSelfies':
                return `A prioridade máxima é extrair as características faciais exatas da pessoa na foto de referência. IGNORE COMPLETAMENTE as roupas, o corpo e o fundo da foto original. Integre perfeitamente a pessoa na seguinte cena cinematográfica e fotorrealista: ${prompt.base}. Gere um corpo totalmente novo para a pessoa, com roupas, iluminação, cabelo e pose que correspondam perfeitamente à atmosfera e ao período histórico descritos. É crucial que a proporção entre a cabeça e o corpo seja natural e anatomicamente correta. O resultado deve ser uma imagem coesa e crível, como um quadro de um filme de alta produção, não uma colagem.`;
            case 'hairStyler': {
                let instruction = `A prioridade máxima é manter as características faciais exatas, a semelhança e o gênero percebido da pessoa na foto de referência. MANTENHA A COMPOSIÇÃO ORIGINAL DA FOTO, incluindo roupas e fundo. A única alteração deve ser no cabelo da pessoa. Estilize o cabelo para ser um exemplo perfeito e hiper-realista de ${prompt.base}. A textura do cabelo deve ser realista, com fios individuais, reflexos e sombras naturais visíveis. Garanta que o novo penteado e cor se misturem perfeitamente com a iluminação da foto original. Não altere a estrutura facial, roupas ou fundo.`;
    
                if (['Curto', 'Médio', 'Longo'].includes(prompt.id)) {
                    instruction += " Maintain the person's original hair texture (e.g., straight, wavy, curly).";
                }
    
                if (hairColors && hairColors.length > 0) {
                    if (hairColors.length === 1) {
                        instruction += ` The hair color should be ${hairColors[0]}.`;
                    } else if (hairColors.length === 2) {
                        instruction += ` The hair should be a mix of two colors: ${hairColors[0]} and ${hairColors[1]}.`;
                    }
                }
                return instruction;
            }
            case 'headshots': {
                const poseInstruction = headshotPose === 'Forward' ? 'facing forward towards the camera' : 'posed at a slight angle to the camera';
                return `A prioridade máxima é extrair as características faciais exatas e o penteado da pessoa na foto de referência. IGNORE COMPLETAMENTE as roupas, o corpo e o fundo da foto original. Transforme a imagem em um retrato profissional de alta qualidade. Gere um novo corpo e traje profissional para a pessoa, que deve estar ${prompt.base}. A pessoa deve estar ${poseInstruction} com uma expressão de "${headshotExpression}". É crucial que a proporção entre a cabeça e o corpo seja natural e anatomicamente correta. O fundo deve ser um fundo de estúdio limpo, neutro e desfocado. A iluminação deve ser profissional e lisonjeira. A imagem final deve ser nítida, de alta resolução e parecer ter sido tirada com uma câmera DSLR profissional.`;
            }
            case 'eightiesMall':
                return `A prioridade máxima é extrair as características faciais exatas da pessoa na foto de referência. IGNORE COMPLETAMENTE as roupas, o corpo e o fundo da foto original. Transforme a imagem em uma foto de um ensaio fotográfico de shopping dos anos 80. O estilo geral para todo o ensaio é: "${currentAlbumStyle}". Para esta foto específica, a pessoa deve estar em ${prompt.base}. Gere um corpo, roupas e penteado no estilo dos anos 80 que sejam consistentes em todas as fotos deste conjunto. A proporção cabeça-corpo deve ser realista. O fundo e a iluminação também devem corresponder ao estilo geral para cada foto, com o característico foco suave e aparência levemente nebulosa de uma foto de estúdio profissional dos anos 80.`;
            case 'styleLookbook': {
                const finalStyle = lookbookStyle === 'Outro' ? customLookbookStyle : lookbookStyle;
                return `A prioridade máxima é extrair as características faciais exatas da pessoa na foto de referência. IGNORE COMPLETAMENTE as roupas, o corpo e o fundo da foto original. Transforme a imagem em uma foto de lookbook de alta-costura. O estilo de moda geral para todo o lookbook é "${finalStyle}". Para esta foto específica, crie um corpo totalmente novo com um traje único e estiloso que se encaixe no estilo geral, e coloque a pessoa em ${prompt.base} em um cenário de moda adequado. É crucial que a proporção entre a cabeça e o corpo seja natural e anatomicamente correta. O cabelo e a maquiagem da pessoa também devem complementar o estilo. Cada foto no lookbook deve apresentar um traje diferente. A imagem deve ter a qualidade de uma revista de moda de ponta, com iluminação, composição e uma clara sensação editorial profissional.`;
            }
            case 'figurines':
                return `A prioridade máxima é usar APENAS as características faciais e a semelhança da pessoa na foto de referência. Transforme a pessoa em uma estatueta em miniatura com base na seguinte descrição, colocando-a em um ambiente realista: ${prompt.base}. O corpo, as roupas e a pose da estatueta devem ser gerados do zero para corresponder ao estilo descrito. Preste muita atenção às texturas realistas, materiais (como porcelana, vinil ou madeira) e à forma como a luz interage com a superfície da estatueta. A profundidade de campo deve ser rasa para enfatizar a escala em miniatura. A imagem final deve parecer uma fotografia real de um objeto físico.`;
            default:
                return `Create an image based on the reference photo and this prompt: ${prompt.base}`;
        }
    };

    const handleColorChange = (index: number, newColor: string) => {
        setHairColors(prev => {
            const newColors = [...prev];
            newColors[index] = newColor;
            return newColors;
        });
    };

    const addHairColor = () => {
        if (hairColors.length < 2) {
            setHairColors(prev => [...prev, '#4a2c20']);
        }
    };

    const removeHairColor = (index: number) => {
        setHairColors(prev => prev.filter((_, i) => i !== index));
    };

    const handleHairStyleSelect = (styleId: string) => {
        if (styleId === 'Outro') {
            setIsCustomHairActive(prev => {
                const isActivating = !prev;
                if (isActivating && selectedHairStyles.length >= 6) {
                    setError("Você pode selecionar no máximo 6 estilos.");
                    return prev;
                }
                if (!isActivating) setCustomHairStyle('');
                return isActivating;
            });
            return;
        }
    
        setSelectedHairStyles(prev => {
            const isSelected = prev.includes(styleId);
            const totalSelected = prev.length + (isCustomHairActive ? 1 : 0);
            
            if (isSelected) {
                return prev.filter(s => s !== styleId);
            }
            
            if (totalSelected < 6) {
                return [...prev, styleId];
            }
            
            setError("Você pode selecionar no máximo 6 estilos.");
            return prev;
        });
    };

    const regenerateImageAtIndex = async (imageIndex: number) => {
        if (!template || !uploadedImage) return;

        setGeneratedImages(prev => prev.map((img, index) =>
            index === imageIndex ? { ...img, status: 'pending' } : img
        ));
        setError(null);
    
        const activeTemplate = templates[template];
        const promptsForGeneration = template === 'hairStyler'
            ? [
                ...activeTemplate.prompts.filter(p => selectedHairStyles.includes(p.id)),
                ...(isCustomHairActive && customHairStyle.trim() !== '' ? [{ id: customHairStyle, base: customHairStyle }] : [])
            ]
            : activeTemplate.prompts;

        const prompt = promptsForGeneration[imageIndex];
        if (!prompt) {
            setError("Não foi possível encontrar o prompt para gerar novamente.");
            setGeneratedImages(prev => prev.map((img, index) => index === imageIndex ? { ...img, status: 'failed' } : img));
            return;
        }
    
        try {
            const [header, data] = uploadedImage.split(',');
            const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
            const modelInstruction = getModelInstruction(template, prompt, { headshotExpression, headshotPose, currentAlbumStyle, lookbookStyle, customLookbookStyle, hairColors });
    
            const imageUrl = await generateStyledImage(modelInstruction, data, mimeType);
    
            setGeneratedImages(prev => prev.map((img, index) =>
                index === imageIndex ? { ...img, status: 'success', imageUrl } : img
            ));
    
        } catch (err) {
            console.error(`Regeneration failed for ${prompt.id}:`, err);
            setError(`Oops! A nova geração para "${prompt.id}" falhou. Por favor, tente novamente.`);
            setGeneratedImages(prev => prev.map((img, index) =>
                index === imageIndex ? { ...img, status: 'failed' } : img
            ));
        }
    };
    
    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setIsUploading(true);
            setError(null);
            try {
                const base64Image = await toBase64(file);
                setUploadedImage(base64Image);
                setGeneratedImages([]); 
            } catch (err) {
                setError("Não foi possível processar essa imagem. Por favor, tente outro arquivo.");
            } finally {
                setIsUploading(false);
            }
        }
    };
    
    const handleCaptureConfirm = (imageDataUrl: string) => {
        setUploadedImage(imageDataUrl);
        setGeneratedImages([]);
        setError(null);
    };

    const handleGenerateClick = async () => {
        if (!uploadedImage || !template) {
            setError(!uploadedImage ? "Por favor, envie uma foto para começar!" : "Por favor, selecione um tema!");
            return;
        }
        if (template === 'styleLookbook' && (lookbookStyle === '' || (lookbookStyle === 'Outro' && customLookbookStyle.trim() === ''))) {
            setError("Por favor, escolha ou insira um estilo de moda para o seu lookbook!");
            return;
        }
        if (template === 'hairStyler' && selectedHairStyles.length === 0 && (!isCustomHairActive || customHairStyle.trim() === '')) {
            setError("Por favor, selecione pelo menos um estilo de cabelo para gerar!");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImages([]);
        
        setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);

        const [header, data] = uploadedImage.split(',');
        const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
        const activeTemplate = templates[template];

        let dynamicStyleForAlbum = currentAlbumStyle;
        if (template === 'eightiesMall') {
            setIsSettingUp(true);
            try {
                dynamicStyleForAlbum = await generateDynamicPrompt("A specific, creative, and detailed style for an 80s mall portrait studio photoshoot.");
                setCurrentAlbumStyle(dynamicStyleForAlbum);
            } catch(e) {
                setError("Não conseguimos gerar um estilo para a sessão de fotos. Tente novamente.");
                setIsLoading(false);
                setIsSettingUp(false);
                return;
            }
            setIsSettingUp(false);
        } else {
            setCurrentAlbumStyle(''); 
        }

        const promptsForGeneration = template === 'hairStyler'
            ? [
                ...activeTemplate.prompts.filter(p => selectedHairStyles.includes(p.id)),
                ...(isCustomHairActive && customHairStyle.trim() !== '' ? [{ id: customHairStyle, base: customHairStyle }] : [])
            ]
            : activeTemplate.prompts;

        if (!promptsForGeneration || promptsForGeneration.length === 0) {
            setError("Houve um problema ao preparar as ideias criativas. Tente novamente.");
            setIsLoading(false);
            return;
        }

        setGeneratedImages(promptsForGeneration.map(p => ({ id: p.id, status: 'pending', imageUrl: null })));

        for (let i = 0; i < promptsForGeneration.length; i++) {
            const p = promptsForGeneration[i];
            try {
                const modelInstruction = getModelInstruction(template, p, { headshotExpression, headshotPose, currentAlbumStyle: dynamicStyleForAlbum, lookbookStyle, customLookbookStyle, hairColors });
                const imageUrl = await generateStyledImage(modelInstruction, data, mimeType);
                setGeneratedImages(prev => prev.map((img, index) => index === i ? { ...img, status: 'success', imageUrl } : img));
            } catch (err) {
                console.error(`Failed to generate image for ${p.id}:`, err);
                setGeneratedImages(prev => prev.map((img, index) => index === i ? { ...img, status: 'failed' } : img));
            }
        }
        setIsLoading(false);
    };

    const handleDownloadRequest = async (imageUrl: string, era: string, ratio: string) => {
        try {
            const croppedImageUrl = await cropImage(imageUrl, ratio);
            await triggerDownload(croppedImageUrl, `pedjagram-${era.toLowerCase().replace(/\s+/g, '-')}-${ratio.replace(':', 'x')}.png`);
        } catch (err) {
            setError(`Não foi possível preparar essa imagem para download. Tente novamente.`);
        }
    };

    const handleAlbumDownloadRequest = async (ratio: string) => {
        if (isDownloadingAlbum || !template) return;
        setIsDownloadingAlbum(true);
        setError(null);

        try {
            const successfulImages = generatedImages
                .filter(img => img.status === 'success' && img.imageUrl)
                .map(img => ({ url: img.imageUrl as string, label: img.id }));

            if (successfulImages.length === 0) {
                throw new Error("Não há imagens geradas com sucesso para incluir em um álbum.");
            }
            
            const shouldAddLabel = !['headshots', 'eightiesMall', 'styleLookbook', 'figurines'].includes(template);
            const albumDataUrl = await createAlbumGrid(successfulImages, ratio, shouldAddLabel);
            await triggerDownload(albumDataUrl, `pedjagram-album-${ratio.replace(':', 'x')}.png`);

        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Um erro desconhecido ocorreu.";
            setError(`Desculpe, o download do álbum falhou: ${errorMessage}`);
        } finally {
            setIsDownloadingAlbum(false);
        }
    };
    
    const handleTemplateSelect = (templateId: string | null) => {
        setTemplate(templateId);
        setHeadshotExpression('Sorriso Amigável');
        setHeadshotPose('Olhando para Frente');
        setLookbookStyle('');
        setCustomLookbookStyle('');
        setHairColors([]);
        setSelectedHairStyles([]);
        setCustomHairStyle('');
        setIsCustomHairActive(false);
    };

    const handleStartOver = () => {
        setGeneratedImages([]);
        setUploadedImage(null);
        setError(null);
        handleTemplateSelect(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    
    const progress = generatedImages.length > 0
        ? (generatedImages.filter(img => img.status !== 'pending').length / generatedImages.length) * 100
        : 0;

    const totalSelectedStyles = selectedHairStyles.length + (isCustomHairActive ? 1 : 0);
    
    return (
        <>
            <style>{`
              body { font-family: 'Inter', sans-serif; background-color: #000000; }
              .font-caveat { font-family: 'Caveat', cursive; }
              @keyframes fade-in-down {
                0% { opacity: 0; transform: translateY(-20px) translateX(-50%); }
                100% { opacity: 1; transform: translateY(0) translateX(-50%); }
              }
              .animate-fade-in-down { animation: fade-in-down 0.5s ease-out forwards; }
            `}</style>
            
            <CameraModal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} onCapture={handleCaptureConfirm} />

            <div className="bg-black text-gray-200 min-h-screen flex flex-col items-center p-4 pb-20">
                 <ErrorNotification message={error} onDismiss={() => setError(null)} />
                
                <div className="w-full max-w-6xl mx-auto">
                    <header className="text-center my-12">
                        <h1 className="text-6xl md:text-7xl font-caveat text-white tracking-tight">
                            Pedja<span className="text-yellow-400">gram</span>
                        </h1>
                        <p className="mt-4 text-lg text-gray-500">Transforme suas fotos com o poder da IA.</p>
                    </header>

                    <main>
                        <div className="bg-gray-900/50 backdrop-blur-sm p-8 rounded-2xl shadow-2xl border border-gray-800 mb-16">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

                                <div>
                                    <h2 className="text-2xl font-semibold mb-6 text-white">1. Sua Foto</h2>
                                    <div 
                                        className="w-full aspect-square border-4 border-dashed border-gray-700 rounded-xl flex items-center justify-center cursor-pointer hover:border-yellow-400 transition-colors bg-gray-800 overflow-hidden shadow-inner"
                                        onClick={() => !uploadedImage && fileInputRef.current?.click()}
                                    >
                                        {isUploading ? (
                                            <div className="flex flex-col items-center"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-yellow-400"></div><p className="text-gray-400 mt-4">Enviando...</p></div>
                                        ) : uploadedImage ? (
                                            <img src={uploadedImage} alt="Prévia da imagem" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="flex flex-col items-center justify-center p-6 text-center text-gray-500">
                                                <IconUpload />
                                                <p className="mt-4 text-lg text-gray-300">Clique para enviar um arquivo</p>
                                                <p className="mt-4 text-sm">ou</p>
                                                <Button onClick={(e) => { e.stopPropagation(); setIsCameraOpen(true); }} className="mt-2"><div className="flex items-center gap-2"><IconCamera /><span>Usar Câmera</span></div></Button>
                                            </div>
                                        )}
                                    </div>
                                    {uploadedImage && !isUploading && (
                                        <div className="flex flex-col sm:flex-row gap-4 mt-4 w-full">
                                            <Button onClick={() => fileInputRef.current?.click()} className="flex-1">Trocar Arquivo</Button>
                                            <Button onClick={() => setIsCameraOpen(true)} className="flex-1"><div className="flex items-center justify-center gap-2"><IconCamera /><span>Usar Câmera</span></div></Button>
                                        </div>
                                    )}
                                     <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/png, image/jpeg" className="hidden" />
                                </div>

                                <div>
                                     <h2 className="text-2xl font-semibold mb-6 text-white">2. Escolha um Tema</h2>
                                     <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
                                        {Object.entries(templates).map(([key, data]) => <TemplateCard key={key} id={key} name={data.name} icon={data.icon} description={data.description} isSelected={template === key} onSelect={() => handleTemplateSelect(key)} />)}
                                     </div>
                                     
                                     {template === 'hairStyler' && (
                                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.3 }} className="p-6 border border-gray-700 rounded-xl space-y-6 bg-gray-800/50">
                                            <div className="flex justify-between items-center"><h3 className='text-xl font-semibold text-white'>Personalizar Penteado</h3><span className={`text-sm font-bold ${totalSelectedStyles >= 6 ? 'text-yellow-400' : 'text-gray-500'}`}>{totalSelectedStyles} / 6</span></div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-400 mb-3">Estilo (selecione até 6)</label>
                                                <div className="flex flex-wrap gap-3">
                                                    {templates.hairStyler.prompts.map(prompt => <button key={prompt.id} onClick={() => handleHairStyleSelect(prompt.id)} className={`cursor-pointer px-3 py-1.5 text-sm rounded-full transition-colors font-semibold ${selectedHairStyles.includes(prompt.id) ? 'bg-yellow-400 text-black' : 'bg-gray-800 hover:bg-gray-700 text-gray-300'}`}>{prompt.id}</button>)}
                                                    <button onClick={() => handleHairStyleSelect('Outro')} className={`cursor-pointer px-3 py-1.5 text-sm rounded-full transition-colors font-semibold ${isCustomHairActive ? 'bg-yellow-400 text-black' : 'bg-gray-800 hover:bg-gray-700 text-gray-300'}`}>Outro...</button>
                                                </div>
                                            </div>
                                            {isCustomHairActive && <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}><label className="block text-sm font-medium text-gray-400 mb-2">Seu Estilo Personalizado</label><input type="text" placeholder="ex: Um moicano rosa vibrante" value={customHairStyle} onChange={(e) => setCustomHairStyle(e.target.value)} className="w-full bg-gray-800 border border-gray-600 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-white" /></motion.div>}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-400 mb-3">Cor do Cabelo</label>
                                                <div className="flex items-center gap-4 flex-wrap">
                                                    {hairColors.map((color, index) => (
                                                        <motion.div key={index} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-2 p-2 bg-gray-700/50 rounded-lg border border-gray-600">
                                                            <div className="relative w-10 h-10 rounded-md overflow-hidden" style={{ backgroundColor: color }}><input type="color" value={color} onChange={(e) => handleColorChange(index, e.target.value)} className="absolute inset-0 w-full h-full cursor-pointer opacity-0" /></div>
                                                            <span className="font-mono text-sm text-gray-300 uppercase">{color}</span>
                                                            <button onClick={() => removeHairColor(index)} className="p-1 rounded-full text-gray-500 hover:bg-gray-600 hover:text-red-400 transition-colors" aria-label="Remover cor"><IconX /></button>
                                                        </motion.div>
                                                    ))}
                                                    {hairColors.length < 2 && <button onClick={addHairColor} className="flex items-center justify-center gap-2 h-[68px] px-4 rounded-lg border-2 border-dashed border-gray-600 hover:border-yellow-400 text-gray-400 hover:text-yellow-400 transition-colors bg-gray-700/30"><IconPlus /><span>{hairColors.length === 0 ? 'Adicionar Cor' : 'Adicionar Mecha'}</span></button>}
                                                </div>
                                                {hairColors.length > 0 && <button onClick={() => setHairColors([])} className="text-xs text-gray-500 hover:text-white transition-colors mt-3">Limpar todas as cores</button>}
                                            </div>
                                        </motion.div>
                                     )}

                                     {template === 'headshots' && (
                                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.3 }} className="p-6 border border-gray-700 rounded-xl space-y-6 bg-gray-800/50">
                                            <h3 className='text-xl font-semibold text-white'>Personalizar Retrato</h3>
                                            <div><label className="block text-sm font-medium text-gray-400 mb-3">Expressão Facial</label><div className="flex flex-wrap gap-3"><RadioPill name="expression" value="Sorriso Amigável" label="Sorriso Amigável" checked={headshotExpression === 'Sorriso Amigável'} onChange={e => setHeadshotExpression(e.target.value)} /><RadioPill name="expression" value="Olhar Confiante" label="Olhar Confiante" checked={headshotExpression === 'Olhar Confiante'} onChange={e => setHeadshotExpression(e.target.value)} /><RadioPill name="expression" value="Olhar Pensativo" label="Olhar Pensativo" checked={headshotExpression === 'Olhar Pensativo'} onChange={e => setHeadshotExpression(e.target.value)} /></div></div>
                                            <div><label className="block text-sm font-medium text-gray-400 mb-3">Pose</label><div className="flex flex-wrap gap-3"><RadioPill name="pose" value="Olhando para Frente" label="Olhando para Frente" checked={headshotPose === 'Olhando para Frente'} onChange={e => setHeadshotPose(e.target.value)} /><RadioPill name="pose" value="Leve Ângulo" label="Leve Ângulo" checked={headshotPose === 'Leve Ângulo'} onChange={e => setHeadshotPose(e.target.value)} /></div></div>
                                         </motion.div>
                                     )}

                                     {template === 'styleLookbook' && templates.styleLookbook.styles && (
                                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.3 }} className="p-6 border border-gray-700 rounded-xl space-y-6 bg-gray-800/50">
                                            <h3 className='text-xl font-semibold text-white'>Escolha um Estilo de Moda</h3>
                                            <div>
                                                <div className="flex flex-wrap gap-3">
                                                    {templates.styleLookbook.styles.map(style => <RadioPill key={style} name="style" value={style} label={style} checked={lookbookStyle === style} onChange={e => { setLookbookStyle(e.target.value); setCustomLookbookStyle(''); }} />)}
                                                    <RadioPill name="style" value="Outro" label="Outro..." checked={lookbookStyle === 'Outro'} onChange={e => setLookbookStyle(e.target.value)} />
                                                </div>
                                            </div>
                                            {lookbookStyle === 'Outro' && <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}><label className="block text-sm font-medium text-gray-400 mb-2">Seu Estilo Personalizado</label><input type="text" placeholder="ex: Cyberpunk, Avant-garde" value={customLookbookStyle} onChange={(e) => setCustomLookbookStyle(e.target.value)} className="w-full bg-gray-800 border border-gray-600 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-white" /></motion.div>}
                                        </motion.div>
                                     )}
                                </div>
                            </div>
                            <div className="mt-12 text-center"><Button onClick={handleGenerateClick} disabled={!uploadedImage || !template || isLoading || isUploading || isSettingUp} primary className="text-lg px-12 py-4"><div className="flex items-center gap-3">{isLoading || isSettingUp ? <><div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-black"></div>{isSettingUp ? "Preparando o cenário..." : `Gerando... (${Math.round(progress)}%)`}</> : <><IconSparkles />Gerar Fotos</>}</div></Button></div>
                        </div>

                        <div ref={resultsRef}>
                            {isSettingUp && <div className="text-center my-20 flex flex-col items-center p-10 bg-gray-900/70 rounded-2xl"><div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-pink-500 mb-6"></div><p className="text-2xl text-pink-400 font-semibold tracking-wider italic">Arrumando o cabelo e ligando os lasers...</p><p className="text-gray-400 mt-2">Gerando um estilo de sessão de fotos dos anos 80 totalmente demais!</p></div>}
                            {(isLoading || generatedImages.length > 0) && !isSettingUp && (
                                <div className="mt-16">
                                    <h2 className="text-3xl font-bold text-white mb-8 text-center">Suas Fotos Geradas</h2>
                                    {isLoading && (
                                        <div className="w-full max-w-4xl mx-auto mb-8 text-center">
                                            <div className="bg-gray-800 rounded-full h-3 overflow-hidden shadow-md">
                                                <motion.div className="bg-yellow-400 h-3 rounded-full" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
                                            </div>
                                            <p className="text-gray-400 mt-4 text-sm">Por favor, mantenha esta janela aberta enquanto suas fotos são geradas.</p>
                                        </div>
                                    )}
                                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mt-8">
                                        {generatedImages.map((img, index) => {
                                            // FIX: Safely determine isPolaroid and remove unused activeTemplate variable.
                                            const isPolaroid = template ? templates[template].isPolaroid : true;
                                            const showLabel = template ? !['headshots', 'eightiesMall', 'styleLookbook', 'figurines'].includes(template) : true;
                                            
                                            switch (img.status) {
                                                case 'success': return <PhotoDisplay key={`${img.id}-${index}-success`} era={img.id} imageUrl={img.imageUrl!} onDownload={handleDownloadRequest} onRegenerate={() => regenerateImageAtIndex(index)} isPolaroid={isPolaroid} index={index} showLabel={showLabel} />;
                                                case 'failed': return <ErrorCard key={`${img.id}-${index}-failed`} era={img.id} isPolaroid={isPolaroid} onRegenerate={() => regenerateImageAtIndex(index)} showLabel={showLabel} />;
                                                default: return <LoadingCard key={`${img.id}-${index}-pending`} isPolaroid={isPolaroid} showLabel={showLabel} />;
                                            }
                                        })}
                                    </div>
                                    <p className="text-center text-xs text-gray-600 mt-8">Feito com Gemini</p>
                                </div>
                            )}

                            {!isLoading && generatedImages.length > 0 && (
                                <div className="text-center mt-16 mb-12 flex justify-center gap-6">
                                    <Button onClick={handleStartOver}>Começar de Novo</Button>
                                    <AlbumDownloadButton isDownloading={isDownloadingAlbum} onDownloadRequest={handleAlbumDownloadRequest} />
                                </div>
                            )}
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
};

export default App;
